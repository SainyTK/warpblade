import { breakFoe, isBroken, own, tech } from "../../../combat";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { Landed } from "../../../types/moves";
import { giveHalo } from "./halo";

const TURNING_DAWN = "edDawnTurn";
const REST_OF_A_BREAK = 0.5;
const HALF_HALO = 50;

export interface BreakState {
  brokenSeen: ReadonlySet<Enemy>;
}

export const freshBreaks = (): BreakState => ({ brokenSeen: new Set() });

export function breakAtDawn(hit: Landed): void {
  if (hit.move === TURNING_DAWN && hit.kind === "light" && !hit.killed && tech("ve_ed_break") > 0) {
    breakFoe(hit.foe, REST_OF_A_BREAK);
  }
}

export function watchBreaks(): void {
  const state = own<BreakState>();
  const broken = game.enemies.filter((e) => e.hp > 0 && isBroken(e));
  if (tech("ve_ed_break") > 1 && broken.some((e) => !state.brokenSeen.has(e))) {
    giveHalo(HALF_HALO);
  }
  state.brokenSeen = new Set(broken);
}
