import { tech } from "../../../combat";
import type { Enemy } from "../../../types/enemy";
import type { BurstBlow } from "../shared/burstWounds";
import { FULL_WOUNDS, singleBloom } from "./cap";

const LIFTED_BY = 3;
const LIFT = -270;
const IN_THE_AIR = 1.5;
const FULL_BREAKS = 2;
const PER_WOUND = 0.05;

function crowded(blow: BurstBlow, count: number): BurstBlow {
  return singleBloom() ? { ...blow, power: blow.power * (1 + PER_WOUND * (count - 1)) } : blow;
}

function lifted(blow: BurstBlow, foe: Enemy, count: number): BurstBlow {
  const rank = tech("sa_pb_air");
  return {
    ...blow,
    power: blow.power * (rank > 1 && foe.air ? IN_THE_AIR : 1),
    launch: rank > 0 && count >= LIFTED_BY ? LIFT : undefined,
  };
}

function fullBreak(blow: BurstBlow, count: number): BurstBlow {
  const more = count >= FULL_WOUNDS && tech("sa_pb_full") > 0 ? FULL_BREAKS : 0;
  return { ...blow, breaks: (blow.breaks ?? 0) + more };
}

export const shapeBurst = (blow: BurstBlow, foe: Enemy, count: number): BurstBlow =>
  fullBreak(lifted(crowded(blow, count), foe, count), count);
