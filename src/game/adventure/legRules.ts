import type { BigFoeCall } from "../../constants/defense";
import { DEFENSE_SECONDS } from "../../constants/defense";
import { LEG_CALLS } from "../../constants/journey";
import type { LegPlan } from "../../types/journey";
import type { Defense } from "./defense";

const ELITE_AWAY = 240;
const BIG_AWAY = 260;

export function legCalls(leg: LegPlan): BigFoeCall[] {
  const at = (share: number): number => (leg.from + (leg.to - leg.from) * share) / DEFENSE_SECONDS;
  if (leg.quiet) {
    return [{ at: 0, kind: "boss", distance: BIG_AWAY }];
  }
  if (leg.kind === "lord") {
    return [{ at: at(LEG_CALLS.boss), kind: "boss", distance: BIG_AWAY }];
  }
  if (leg.kind === "duel") {
    return [{ at: at(LEG_CALLS.mini), kind: "mini", distance: BIG_AWAY }];
  }
  return [{ at: at(LEG_CALLS.elite), kind: "elite", distance: ELITE_AWAY }];
}

export function legDone(run: Defense): boolean {
  const { leg } = run;
  if (!leg) {
    return false;
  }
  if (leg.kind === "hunt") {
    return run.gatesBroken >= leg.gates;
  }
  if (leg.kind === "duel") {
    return run.miniDefeated;
  }
  return leg.kind === "lord" ? run.bossDefeated : run.elapsed >= leg.to;
}

export function legGoal(run: Defense): string | null {
  const { leg } = run;
  if (!leg || leg.kind === "hold") {
    return null;
  }
  return leg.kind === "hunt" ? `${run.gatesBroken} / ${leg.gates} gates` : leg.kind === "duel" ? "Duel" : "Lord";
}
