import { holdTell } from "../../combat/duel";
import {
  BODY_BREAK,
  BOSS_ARENA,
  BOSS_ENTRANCE,
  BOSS_FINALE,
  BOSS_FRENZY,
  BOSS_HASTE,
  BOSS_PHASES,
  BOSS_SHIFT,
  ENRAGE_AFTER,
} from "../../constants/bossFight";
import { OPENING, SCRIPT } from "../../constants/bossScript";
import { GROUND } from "../../constants/stage";
import { BIG_FOE_POWER } from "../../constants/stageArc";
import { sfx } from "../../services/audio";
import { runRates } from "../../store/meta";
import type { BossCard, BossMoment, BossProfile, FightKind } from "../../types/bossFight";
import type { Enemy, EnemyState } from "../../types/enemy";
import { showBanner } from "../banners";
import { enemyCenter } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { asFoe } from "../foeFx";
import { game, hero, rng } from "../state";
import { createBodyBreak } from "./bodyBreak";
import { type ControlMemory, forgetControl, resistControl } from "./control";
import { bodyBreaks, burst, callAdds, deflect, holdBreath, roar, shiftBlast, telegraph } from "./moments";
import { breakPoise, freshPoise, type Poise, updatePoise } from "./poise";
import {
  dropRun,
  type Opening,
  type ScriptRun,
  startOpening,
  startRun,
  stepOpening,
  stepRun,
  windShare,
} from "./script";

const DEFLECT_EVERY = 0.12;
const FIRST_SIGNATURE = 0.6;
const SIGNATURE_LINGER = 0.3;

export interface BossFight {
  profile: BossProfile;
  kind: FightKind;
  boss: Enemy | null;
  moment: BossMoment;
  t: number;
  dark: number;
  rage: number;
  phase: number;
  clock: number;
  enraged: boolean;
  last: EnemyState | null;
  at: readonly [number, number];
  card: BossCard | null;
  cardLeft: number;
  finaleCard: BossCard;
  deflectedAt: number;
  signatureIn: number;
  charging: number;
  signatures: number;
  roaring: boolean;
  scriptIn: number;
  run: ScriptRun | null;
  opening: Opening | null;
  poise: Poise;
  control: ControlMemory;
}

let fight: BossFight | null = null;

export const currentBossFight = (): BossFight | null => fight;

export function resetBossFight(): void {
  fight = null;
}

export function openBossFight(profile: BossProfile | null, kind: FightKind, finaleCard: BossCard): boolean {
  if (!profile) {
    fight = null;
    return false;
  }
  fight = {
    profile,
    kind,
    boss: null,
    moment: "gather",
    t: 0,
    dark: 0,
    rage: 0,
    phase: 1,
    clock: 0,
    enraged: false,
    last: null,
    at: [0, 0],
    card: null,
    cardLeft: 0,
    finaleCard,
    deflectedAt: 0,
    signatureIn: (profile.signature?.every[0] ?? 0) * FIRST_SIGNATURE,
    charging: 0,
    signatures: 0,
    roaring: false,
    scriptIn: (profile.script?.every[0] ?? 0) * SCRIPT.first,
    run: null,
    opening: null,
    poise: freshPoise(),
    control: forgetControl(),
  };
  return true;
}

export function bossArrived(boss: Enemy, name: string, usualHp: number): void {
  if (!fight) return;
  const hp = Math.round(usualHp * (fight.profile.hp ?? 1));
  boss.max = hp;
  boss.hp = hp;
  boss.power *= fight.profile.power * BIG_FOE_POWER;
  boss.title = name;
  Object.assign(fight, { boss, moment: "entrance", t: 0, last: boss.state, at: enemyCenter(boss) });
  showCard(fight, { label: "", name, sub: fight.profile.epithet, tone: "boss" }, BOSS_ENTRANCE.card);
}

function showCard(f: BossFight, card: BossCard, seconds: number): void {
  f.card = card;
  f.cardLeft = seconds;
}

function enter(f: BossFight, moment: BossMoment): void {
  f.moment = moment;
  f.t = 0;
}

function darkness(f: BossFight): number {
  if (f.moment === "gather" || f.moment === "entrance") return BOSS_ARENA.gather;
  if (f.moment === "finale") return BOSS_ARENA.finale;
  if (f.moment === "over") return 0;
  return f.phase > 1 ? BOSS_ARENA.rage : BOSS_ARENA.fight;
}

function crossed(f: BossFight, at: number, dt: number): boolean {
  return f.t >= at && f.t - dt < at;
}

function haste(f: BossFight): number {
  if (f.enraged) return BOSS_FRENZY.enraged;
  if (f.phase >= 3) return BOSS_FRENZY.haste;
  return f.phase > 1 ? BOSS_HASTE.enraged : BOSS_HASTE.calm;
}

function press(f: BossFight, boss: Enemy, dt: number): void {
  boss.cd -= dt * (haste(f) - 1);
  const combo = f.profile.combo;
  if (!combo) return;
  const entered = boss.state !== f.last && combo.states.includes(boss.state);
  const chance = f.phase > 1 ? combo.chance : combo.chance * BOSS_HASTE.calmCombo;
  if (entered && boss.stun <= 0 && rng.chance(chance)) asFoe(() => combo.cast(boss), boss);
  f.last = boss.state;
}

function sign(f: BossFight, boss: Enemy, dt: number): void {
  const signature = f.profile.signature;
  if (!signature || boss.stun > 0) return;
  if (kindOf(boss.type).holdsSignature?.(boss)) {
    if (f.charging > 0) {
      f.charging = 0;
      f.signatureIn = 0;
    }
    return;
  }
  if (f.charging > 0) {
    f.charging -= dt;
    if (f.charging > 0) return;
    asFoe(() => signature.cast(boss, f.signatures++), boss);
    const every = signature.every[f.phase > 1 ? 1 : 0];
    f.signatureIn = f.phase >= 3 || f.enraged ? every / BOSS_FRENZY.haste : every;
    return;
  }
  f.signatureIn -= dt;
  if (f.signatureIn > 0) return;
  if (kindOf(boss.type).delaysSignature?.(boss)) return;
  f.charging = signature.telegraph;
  if (signature.strikes(f.signatures)) {
    holdTell(boss, "red", signature.telegraph + SIGNATURE_LINGER);
  }
  telegraph(f, boss, signature.telegraph);
}

const scriptEvery = (f: BossFight): number => f.profile.script?.every[f.phase > 1 ? 1 : 0] ?? 0;

const mayStartScript = (boss: Enemy): boolean =>
  boss.state === kindOf(boss.type).rest &&
  boss.stun <= 0 &&
  !boss.air &&
  (kindOf(boss.type).flies || boss.y >= GROUND) &&
  hero.state !== "dead" &&
  Math.abs(hero.x - boss.x) <= SCRIPT.reach;

function endScript(f: BossFight): void {
  f.run = null;
  f.scriptIn = scriptEvery(f);
}

function dropScript(f: BossFight, boss: Enemy): void {
  if (f.run) dropRun(f.run, boss);
  f.opening = null;
  endScript(f);
}

/** plays the boss's script on its body in place of its own step; false while the boss acts for itself */
export function playsScript(boss: Enemy, dt: number): boolean {
  const f = fight;
  const script = f?.profile.script;
  if (!f || !script || f.boss !== boss) return false;
  if (f.roaring) {
    boss.st += dt;
    return true;
  }
  if (f.moment !== "fight") return false;
  if (f.opening) {
    if (stepOpening(f.opening, boss, dt)) f.opening = null;
    return true;
  }
  if (f.poise.broken > 0) {
    if (f.run) dropScript(f, boss);
    return false;
  }
  if (!f.run) {
    f.scriptIn -= dt;
    if (f.scriptIn > 0 || !mayStartScript(boss)) return false;
    f.run = startRun(boss, script, f.phase, f.profile.light);
    return true;
  }
  const end = stepRun(f.run, boss, dt);
  if (!end) return true;
  endScript(f);
  if (end === "answered") f.opening = startOpening(boss, f.kind, f.profile.light);
  else Object.assign(boss, { state: "recover", st: 0 });
  return true;
}

/** the boss takes its roaring stance, when it is not in the middle of a change of its own */
function bare(f: BossFight, boss: Enemy): void {
  const script = f.profile.script;
  if (!script || boss.state !== kindOf(boss.type).rest) return;
  f.roaring = true;
  Object.assign(boss, { state: script.roar, st: 0, vx: 0, vy: 0, stun: 0 });
}

function calm(f: BossFight, boss: Enemy): void {
  if (!f.roaring) return;
  f.roaring = false;
  Object.assign(boss, { state: kindOf(boss.type).rest, st: 0 });
}

function phaseNow(f: BossFight, boss: Enemy): number {
  const share = boss.hp / boss.max;
  if (share <= BOSS_PHASES.third) return 3;
  if (f.profile.drivesPhase && share <= BOSS_PHASES.second) boss.phase = Math.max(boss.phase, 2);
  return Math.max(f.phase, boss.phase > 1 ? 2 : 1);
}

function enrage(f: BossFight, boss: Enemy): void {
  const limit = ENRAGE_AFTER[f.kind];
  if (f.enraged || limit === null || f.clock < limit * runRates().bigRage) return;
  f.enraged = true;
  boss.power *= BOSS_FRENZY.enragedPower;
  showBanner(`${boss.title ?? ""} is enraged`, 2, "threat");
  sfx.bossRoar();
}

const scripting = (f: BossFight): boolean => f.run !== null || f.opening !== null;

function follow(f: BossFight, boss: Enemy, dt: number): void {
  if (boss.hp <= 0) {
    dropScript(f, boss);
    startFinale(f, boss);
    return;
  }
  f.at = enemyCenter(boss);
  f.clock += dt;
  enrage(f, boss);
  resistControl(f.control, boss, dt);
  if (!f.opening) updatePoise(f.poise, boss, dt);
  if (scripting(f)) return;
  const phase = Math.min(f.phase + 1, phaseNow(f, boss));
  if (phase > f.phase) {
    f.phase = phase;
    f.charging = 0;
    enter(f, "shift");
    bare(f, boss);
    shiftBlast(f, boss);
    return;
  }
  press(f, boss, dt);
  sign(f, boss, dt);
}

function startFinale(f: BossFight, boss: Enemy): void {
  enter(f, "finale");
  const age = (): number => (fight === f && f.moment === "finale" ? f.t : Number.POSITIVE_INFINITY);
  game.fx.push(createBodyBreak(boss, f.profile.light, BOSS_FINALE.pieces[f.kind], age));
  burst(f, true);
  holdBreath(f);
}

function stepFinale(f: BossFight, dt: number): void {
  const shown = Math.floor(f.t / BOSS_FINALE.every);
  const before = Math.floor((f.t - dt) / BOSS_FINALE.every);
  if (shown !== before && shown <= BOSS_FINALE.bursts) burst(f, false);
  if (crossed(f, BODY_BREAK.at, dt)) {
    bodyBreaks(f);
    showCard(f, f.finaleCard, BOSS_FINALE.card);
  }
  if (f.t >= BOSS_FINALE.done[f.kind]) enter(f, "over");
}

export function updateBossFight(dt: number): void {
  const f = fight;
  if (!f) return;
  f.t += dt;
  f.cardLeft = Math.max(0, f.cardLeft - dt);
  f.dark += (darkness(f) - f.dark) * (1 - Math.exp(-BOSS_ARENA.ease * dt));
  f.rage += ((f.phase > 1 && f.moment !== "over" ? 1 : 0) - f.rage) * (1 - Math.exp(-BOSS_ARENA.ease * dt));
  const boss = f.boss;
  if (f.moment === "entrance" && boss) {
    if (f.roaring) boss.st += dt;
    if (crossed(f, BOSS_ENTRANCE.roarAt, dt)) {
      bare(f, boss);
      roar(f, boss);
    }
    if (f.t >= BOSS_ENTRANCE.hold) {
      calm(f, boss);
      enter(f, "fight");
    }
  } else if (f.moment === "fight" && boss) follow(f, boss, dt);
  else if (f.moment === "shift" && boss) {
    if (crossed(f, BOSS_SHIFT.addsAt, dt)) callAdds(f);
    if (boss.hp <= 0) startFinale(f, boss);
    else if (f.t >= BOSS_SHIFT.untouchable) {
      calm(f, boss);
      f.last = boss.state;
      enter(f, "fight");
    }
  } else if (f.moment === "finale") stepFinale(f, dt);
}

export const bossHeld = (e: Enemy): boolean => fight?.boss === e && fight.moment === "entrance";

export const bossUntouchable = (e: Enemy): boolean =>
  fight?.boss === e && (fight.moment === "entrance" || fight.moment === "shift");

export function bossCharging(e: Enemy): number {
  if (!fight || fight.boss !== e) return 0;
  if (fight.run) return windShare(fight.run);
  const { charging, profile } = fight;
  return charging > 0 && profile.signature ? 1 - charging / profile.signature.telegraph : 0;
}

/** the hero's own blows bite deeper while the boss stands open */
export const openTaken = (e: Enemy, dmg: number, loud: boolean): number =>
  loud && fight?.boss === e && fight.opening && e.duel.broken <= 0 ? dmg * OPENING.taken : dmg;

export function bossDeflects(e: Enemy): boolean {
  if (!fight || !bossUntouchable(e)) return false;
  if (game.t - fight.deflectedAt >= DEFLECT_EVERY) {
    fight.deflectedAt = game.t;
    deflect(fight, e);
  }
  return true;
}

export function bossBroken(e: Enemy, seconds: number): void {
  if (fight?.boss === e) {
    breakPoise(fight.poise, seconds);
  }
}

/** a big foe is coming apart: nothing may cover the moment */
export const bossFalling = (): boolean => fight?.moment === "finale";

/** the stage's last foe is down: no new foe may come through while its body breaks */
export const stageBossFalling = (): boolean => bossFalling() && fight?.kind === "boss";

export const bossFightSettled = (): boolean => !fight || fight.moment === "over";
