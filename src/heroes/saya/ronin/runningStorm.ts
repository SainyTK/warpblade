import { tech } from "../../../combat";
import type { Landed } from "../../../types/moves";
import { callBolt } from "./thunder";

const AFTER = 0.07;
const POWER = 1.8;
const BREAKS = 0.5;
const TAG = "runningStorm";

const stormRuns = (): boolean => tech("sa_rn_running") > 0;

export const stormKeepsChain = (): boolean => tech("sa_rn_running") > 1;

export function runStorm(hits: readonly Landed[]): void {
  if (!stormRuns()) {
    return;
  }
  for (const { foe } of hits) {
    callBolt(foe, { after: AFTER, power: POWER, breaks: BREAKS, tag: TAG });
  }
}

export const felledByStorm = (hit: Landed): boolean => hit.spec.tag === TAG && stormKeepsChain();
