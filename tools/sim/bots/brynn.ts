import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACH = 46;
const THREAT = 64;
const REACTION = 0.17;
const RED_LEAD = 0.3;
const CROWD_GAP = 70;
const FLYER_LIFT = 38;
const ROAR_FURY = 50;
const SKILL_ENERGY = 40;
const STUCK_HOLD = 0.35;
const SLAB_NEAR = 34;
const HP_SAFE = 0.55;
const HP_LOW = 0.3;

interface Grip {
  holding: boolean;
  since: number;
  want: number;
}

const grip: Grip = { holding: false, since: 0, want: 0 };

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

const stances = /^(charge|brace|crouch)\d$/;

// biome-ignore lint/suspicious/noExplicitAny: the live kit state of the game
const kitState = (game: Game): any => game.combat.own();

function letGo(pad: Pad): void {
  if (grip.holding) {
    pad.hold("light", false);
    grip.holding = false;
  }
}

function hold(game: Game, pad: Pad, want: number): void {
  const clock = game.state.game.clock;
  grip.want = want;
  if (!grip.holding) {
    pad.hold("light", true);
    grip.holding = true;
    grip.since = clock;
    return;
  }
  const run = game.state.hero.run;
  if (!run || (!stances.test(run.id) && clock - grip.since > STUCK_HOLD && run.id !== "lift")) {
    letGo(pad);
  }
}

/** a held charge: let go on the pulse of the wanted tier */
function steerCharge(game: Game, pad: Pad): boolean {
  const run = game.state.hero.run;
  if (!grip.holding || !run || !stances.test(run.id)) {
    return false;
  }
  const state = kitState(game);
  if (state.tier >= grip.want) {
    letGo(pad);
  }
  return true;
}

function answerThreat(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  const charging = hero.run && stances.test(hero.run.id);
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      letGo(pad);
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return true;
  }
  const high = threat.lift > FLYER_LIFT;
  if (high && threat.foe.duel.tellFor > RED_LEAD) {
    letGo(pad);
    pad.walk(-toward(threat, hero.face));
    pad.tap("evade");
    return true;
  }
  if (charging) {
    if (threat.gap < REACH && threat.ahead) {
      pad.tap("heavy");
    }
    return true;
  }
  if (threat.gap < REACH && threat.ahead) {
    pad.tap("heavy");
    return true;
  }
  return false;
}

function hpShare(game: Game): number {
  const { hero, progress } = game.state;
  return hero.hp / progress.stats.hp;
}

function wantedTier(game: Game, target: Seen, crowd: number): number {
  const big = target.foe.rank !== "minion" || target.foe.duel.steel > 0;
  if (target.lift > FLYER_LIFT) {
    return 1;
  }
  if (game.state.hero.form === "berserker") {
    const share = hpShare(game);
    if (share < HP_LOW) {
      return big ? 2 : 1;
    }
    return crowd >= 3 && share > HP_SAFE ? 3 : 2;
  }
  if (big) {
    return 3;
  }
  return crowd >= 3 ? 2 : 3;
}

function slabAhead(game: Game, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  if (hero.form !== "earthshaker") {
    return false;
  }
  const slabs = kitState(game).slabs ?? [];
  // biome-ignore lint/suspicious/noExplicitAny: a live slab
  const slab = slabs.find((s: any) => !s.gone && (s.x - hero.x) * hero.face > 0 && Math.abs(s.x - hero.x) < SLAB_NEAR);
  return slab !== undefined && seen.some((s) => s.ahead && (s.foe.x - slab.x) * hero.face > 0);
}

function useCore(game: Game, pad: Pad, crowd: number): boolean {
  const { hero } = game.state;
  const state = kitState(game);
  if (hero.form === "berserker") {
    const share = hpShare(game);
    if (state.roarFor <= 0 && crowd >= 3 && share > HP_LOW && share < 0.85) {
      pad.tap("core");
      return true;
    }
    return false;
  }
  const slabs = (state.slabs ?? []).filter((s: { gone: boolean }) => !s.gone).length;
  if (state.fury >= ROAR_FURY && (crowd >= 3 || slabs >= 2)) {
    pad.tap("core");
    return true;
  }
  return false;
}

function attack(game: Game, pad: Pad, target: Seen, crowd: number): void {
  const { hero } = game.state;
  const duel = target.foe.duel;
  if (duel.broken > 0 || hero.opening > 0) {
    letGo(pad);
    pad.tap("heavy");
    return;
  }
  if (game.combat.burstReady() && (crowd >= 4 || target.foe.rank !== "minion")) {
    letGo(pad);
    pad.tap("burst");
    return;
  }
  if (useCore(game, pad, crowd)) {
    return;
  }
  if (hero.energy >= SKILL_ENERGY && (crowd >= 3 || target.foe.rank !== "minion")) {
    pad.tap("skill");
    return;
  }
  if (!hero.ground) {
    pad.tap(target.lift > 0 ? "light" : "heavy");
    return;
  }
  hold(game, pad, wantedTier(game, target, crowd));
}

/** plays Brynn as a good player would: charges to the tier the moment wants, lets go on the pulse, takes gold blows
 *  in the charge or on the tackle, roars into crowds, and in her classes builds and smashes slabs or spends blood */
export const brynn: Bot = {
  name: "brynn",
  think(game, pad, seen) {
    const { hero } = game.state;
    const near = seen[0];
    if (!near) {
      letGo(pad);
      pad.walk(0);
      return;
    }
    const crowd = seen.filter((s) => s.gap < CROWD_GAP).length;
    if (answerThreat(game, pad, seen)) {
      return;
    }
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (steerCharge(game, pad)) {
      pad.walk(target.ahead ? 0 : toward(target, hero.face));
      return;
    }
    if (slabAhead(game, seen)) {
      pad.tap("heavy");
      return;
    }
    if (target.gap > REACH) {
      letGo(pad);
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.walk(target.ahead ? 0 : toward(target, hero.face));
    if (target.lift > FLYER_LIFT + 10 && hero.ground && target.gap < 30) {
    letGo(pad);
      pad.tap("jump");
      return;
    }
    attack(game, pad, target, crowd);
  },
};
