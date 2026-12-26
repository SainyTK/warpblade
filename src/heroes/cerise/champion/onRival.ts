import { breakFoe, giveBurst, heal, tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import type { Landed, MoveRun } from "../../../types/moves";
import { gainTempo } from "../shared/tempo";
import { inLastDuel } from "./lastDuel";
import { CHAMPION_TEMPO } from "./moves";
import { strikeOnlookers } from "./onlookers";
import { quarrelOn } from "./quarrel";
import { opensDuel, score } from "./rival";
import { rivalFalls } from "./untouched";

const HONOUR_HEAL = 0.07;
const FULL_BURST = 100;
const LAST_MEASURE = "measure4On";
const SALUTE_BREAKS = 2;
const HEART = { below: 0.5, beat: 0.014, lunge: 0.007 } as const;

const onBeat = (run: MoveRun | null): boolean => run?.def.button === "light" && run.id.endsWith("On");

function strikesOnBeat(hit: Landed): void {
  const run = hero.run;
  if (hit.kind !== "light" || !onBeat(run) || hit.move !== run?.id) {
    return;
  }
  if (tech("ce_c_measure") > 0) {
    gainTempo(CHAMPION_TEMPO);
  }
  if (inLastDuel() || (run.id === LAST_MEASURE && tech("ce_c_measure") > 1)) {
    score();
  }
  drink(HEART.beat);
}

function drink(share: number): void {
  if (tech("ce_c_heart") > 0 && hero.hp < progress.stats.hp * HEART.below) {
    heal(share);
  }
}

function executesRival(): void {
  if (tech("ce_c_honor") > 0) {
    heal(HONOUR_HEAL);
  }
  if (tech("ce_c_honor") > 1) {
    giveBurst(FULL_BURST);
  }
}

export function landedOnRival(hit: Landed): void {
  if (opensDuel() && tech("ce_c_salute") > 1) {
    breakFoe(hit.foe, SALUTE_BREAKS);
  }
  if (hit.kind === "light" || hit.kind === "heavy") {
    strikeOnlookers(hit);
  }
  strikesOnBeat(hit);
  if (hit.kind === "heavy" && tech("ce_c_heart") > 1) {
    drink(HEART.lunge);
  }
  if (hit.spec.tag === "lunge" && tech("ce_c_lunge") > 0) {
    breakFoe(hit.foe, 1);
  }
  if (hit.kind === "execute") {
    executesRival();
  }
  if (hit.killed) {
    rivalFalls();
    quarrelOn(hit);
  }
}
