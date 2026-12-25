import { BREAK_BAR, PRESSURE } from "../../constants/duel";
import type { Duel } from "../../types/duel";
import type { Enemy } from "../../types/enemy";
import { isRiftGate } from "../../utils/riftGate";

export type FoeRole = "fodder" | "fighter" | "brute" | "elite" | "mini" | "boss" | "gate";

const HEAVY_SET = 0.75;

export function foeRole(e: Enemy, weight: number): FoeRole {
  if (isRiftGate(e)) {
    return "gate";
  }
  if (e.rank !== "minion") {
    return e.rank;
  }
  if (e.elite) {
    return "elite";
  }
  if (e.fodder) {
    return "fodder";
  }
  return weight >= HEAVY_SET ? "brute" : "fighter";
}

export const answersBack = (role: FoeRole): boolean => role !== "fodder" && role !== "gate";

export function breakBar(role: FoeRole): number {
  return role === "fodder" || role === "gate" ? 0 : BREAK_BAR[role];
}

export function pressureLimit(role: FoeRole): number {
  if (role === "mini" || role === "boss") {
    return PRESSURE.big;
  }
  return role === "elite" ? PRESSURE.elite : role === "brute" ? PRESSURE.brute : PRESSURE.fighter;
}

/** `attacks` starts anywhere, so foes of one pack do not turn red together */
export const freshDuel = (attacks = 0): Duel => ({
  pressure: 0,
  calm: 0,
  steel: 0,
  breakLeft: 0,
  breakMax: 0,
  mending: 0,
  broken: 0,
  tell: null,
  tellFor: 0,
  attacks,
});
