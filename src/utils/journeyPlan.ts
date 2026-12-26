import { DEEP_KINDS, EXPEDITION, LEG_KINDS_AT, LORDS } from "../constants/journey";
import type { StageId } from "../types/campaign";
import type { EnemyType } from "../types/enemy";
import type { Door, LegPay, LegPlan } from "../types/journey";
import type { Rng } from "./rng";

const PAYS: readonly LegPay[] = ["pact", "pact", "technique", "mend", "gold"];

export const isDeep = (leg: number): boolean => leg > EXPEDITION.legs;

export function dealDoors(leg: number, stages: readonly StageId[], last: StageId | null, rng: Rng): Door[] {
  const fresh = stages.filter((stage) => stage !== last);
  const places = rng.shuffle([...(fresh.length >= EXPEDITION.doors ? fresh : stages)]);
  const kinds = LEG_KINDS_AT[leg] ?? DEEP_KINDS;
  const pays = rng.shuffle([...PAYS]);
  return Array.from({ length: EXPEDITION.doors }, (_, i) => ({
    stage: places[i % places.length],
    kind: rng.pick(kinds),
    pay: pays[i],
  }));
}

export function expeditionLeg(leg: number, door: Door, crystalShare: number): LegPlan {
  const deep = isDeep(leg);
  const from = deep ? EXPEDITION.deepFrom : (leg - 1) * EXPEDITION.legClock;
  return {
    kind: door.kind,
    from,
    to: deep ? EXPEDITION.deepTo : from + EXPEDITION.legClock,
    rate: EXPEDITION.rate,
    gates: door.kind === "hunt" ? EXPEDITION.huntGates : 0,
    quiet: false,
    boss: null,
    fallCost: 0,
    crystalShare,
  };
}

export const lordLeg = (boss: EnemyType, crystalShare: number): LegPlan => ({
  kind: "lord",
  from: LORDS.clock,
  to: LORDS.clock + 1,
  rate: 0,
  gates: 0,
  quiet: true,
  boss,
  fallCost: LORDS.fallCost,
  crystalShare,
});
