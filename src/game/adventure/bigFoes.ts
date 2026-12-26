import {
  BIG_FOE_CALLS,
  BIG_FOE_XP_SHARE,
  type BigFoeCall,
  BREATHER_SECONDS,
  THIN_FIELD_HASTE,
} from "../../constants/defense";
import { ENEMIES } from "../../constants/enemies";
import { SECRET_LORD } from "../../constants/journey";
import { STAGE_WAVES } from "../../constants/waves";
import { sfx } from "../../services/audio";
import { runRates } from "../../store/meta";
import type { BossCard } from "../../types/bossFight";
import type { EnemyType } from "../../types/enemy";
import { levelAtSecond, secondsAt, shareAt } from "../../utils/defenseClock";
import { bandXp, bigFoeHp } from "../../utils/stageArc";
import { showBanner } from "../banners";
import { bossArrived, bossFightSettled, bossProfile, openBossFight } from "../bossFight";
import { coop } from "../coopHooks";
import { createRift } from "../effects/rift";
import { makeEnemy } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { feat } from "../feat";
import { miniProfile } from "../miniBoss";
import { openPicks } from "../progress";
import { character, game } from "../state";
import type { BigFoeOnField, Defense } from "./defense";
import { claimFoe, stageFoe } from "./foes";
import { ladderFoeFor } from "./spawner";

const BANNER = 2.2;

function bigFoeType(run: Defense, call: BigFoeCall, level: number): EnemyType {
  if (call.kind === "boss") return run.leg?.boss ?? run.stage.boss;
  if (call.kind === "mini") return run.stage.mini.base;
  return ladderFoeFor(run, level, false);
}

function bigFoeName(run: Defense, call: BigFoeCall, type: EnemyType): string {
  return call.kind === "mini" ? run.stage.mini.name : ENEMIES[type].name;
}

const finaleCard = (name: string): BossCard => ({ label: "", name, sub: "Vanquished", tone: "fallen" });

function openFight(run: Defense, call: BigFoeCall, type: EnemyType, name: string): boolean {
  if (call.kind === "elite") return false;
  const profile = call.kind === "mini" ? miniProfile(run.stage.mini) : bossProfile(type);
  return openBossFight(profile, call.kind, finaleCard(name));
}

function callBigFoe(run: Defense, call: BigFoeCall): void {
  const level = levelAtSecond(run.elapsed);
  const type = bigFoeType(run, call, level);
  const name = bigFoeName(run, call, type);
  const epic = openFight(run, call, type, name);
  if (!epic) showBanner(call.kind === "elite" ? `Elite ${name}` : name, BANNER, "threat");
  const xp = bandXp(level, levelAtSecond(run.elapsed + secondsAt(BIG_FOE_XP_SHARE[call.kind])));
  const way = run.fronts.open.includes("east") && !run.fronts.open.includes("west") ? 1 : -1;
  const x = run.field.center + way * call.distance;
  const rift = kindOf(type).rift;
  const y = rift.y();
  run.foesSpawned++;
  run.bigFoeArriving = true;
  game.fx.push(
    createRift(x, rift.riftY(y), rift.height, 0, () => {
      const elite = call.kind === "elite";
      const foe = claimFoe(
        type === SECRET_LORD ? makeEnemy(type, x, y, STAGE_WAVES) : stageFoe(type, x, y, level, Math.max(0, xp), elite),
      );
      run.bigFoeArriving = false;
      run.bigFoes.push({ foe, kind: call.kind });
      if (call.kind === "mini") foe.rank = "mini";
      const usualHp = type === SECRET_LORD ? foe.max : bigFoeHp(level, call.kind, run.mods);
      const soloHp = Math.round(usualHp * runRates().bigHp);
      const hp = coop()?.scaleFoeHp(foe.rank, soloHp) ?? soloHp;
      if (epic) bossArrived(foe, name, hp);
      else Object.assign(foe, { max: hp, hp, title: name });
      sfx.bossRoar();
    }),
  );
}

function bigFoeDown(run: Defense, fallen: BigFoeOnField): void {
  run.bigFoes = run.bigFoes.filter((entry) => entry !== fallen);
  run.bigFoesDefeated++;
  run.packIn = BREATHER_SECONDS * THIN_FIELD_HASTE;
  if (fallen.kind === "mini") run.miniDefeated = true;
  if (fallen.kind === "boss") run.bossDefeated = true;
  feat({ kind: "waveCleared", wave: game.wave, hero: character.id });
  sfx.gate();
  if (!run.bossDefeated) openPicks();
}

const settled = (entry: BigFoeOnField): boolean => entry.foe.hp <= 0 && (entry.kind === "elite" || bossFightSettled());

export const callsBefore = (seconds: number): number =>
  BIG_FOE_CALLS.filter((call) => call.at < shareAt(seconds)).length;

export function updateBigFoes(run: Defense): void {
  for (const entry of run.bigFoes.filter(settled)) bigFoeDown(run, entry);
  const next = run.calls[run.bigFoeCall];
  if (!next || run.bigFoeArriving || run.elapsed < secondsAt(next.at)) return;
  if (next.kind !== "elite" && !bossFightSettled()) return;
  run.bigFoeCall++;
  callBigFoe(run, next);
}
