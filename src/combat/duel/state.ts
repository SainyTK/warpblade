import { BREAK_BAR, PRESSURE } from "../../constants/duel";
import type { KindRole } from "../../game/enemies/kinds/kind";
import type { Duel } from "../../types/duel";
import type { Enemy } from "../../types/enemy";
import { isRiftGate } from "../../utils/riftGate";

export type FoeRole = KindRole | "fodder" | "elite" | "mini" | "boss" | "gate";

export function foeRole(e: Enemy, kindRole: KindRole): FoeRole {
  if (isRiftGate(e)) {
    return "gate";
  }
  if (e.rank !== "minion") {
    return e.rank;
  }
  if (e.elite) {
    return "elite";
  }
  return e.fodder ? "fodder" : kindRole;
}

const QUIET: ReadonlySet<FoeRole> = new Set(["fodder", "gate", "flyer", "caster"]);

export const answersBack = (role: FoeRole): boolean => !QUIET.has(role);

export function breakBar(role: FoeRole, own: number | undefined): number {
  if (role === "fodder" || role === "gate") {
    return 0;
  }
  return role === "elite" || role === "mini" || role === "boss" ? BREAK_BAR[role] : (own ?? BREAK_BAR[role]);
}

export function pressureLimit(role: FoeRole): number {
  if (role === "mini" || role === "boss") {
    return PRESSURE.big;
  }
  return role === "elite" || role === "brute" || role === "guard" ? PRESSURE[role] : PRESSURE.fighter;
}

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
