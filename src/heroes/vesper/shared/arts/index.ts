import type { Landed, MoveRun } from "../../../../types/moves";
import { type AirBlowState, countAirBlow, freshAirBlows, sharpenAir } from "./airBlows";
import { closeDark } from "./closingDark";
import { wearLoneFoe } from "./loneFoe";
import { freshHour, type HourState, lengthenHour, trailHour } from "./stolenHour";

export { airBlowsIn, landFromAir } from "./airBlows";
export { duelGain } from "./loneFoe";
export { hourPace, stealHour, tickHour } from "./stolenHour";

export interface ArtsState extends AirBlowState, HourState {}

export const freshArts = (): ArtsState => ({ ...freshAirBlows(), ...freshHour() });

const bladeRun = (run: MoveRun): boolean =>
  (run.def.button === "light" || run.def.button === "heavy") && run.def.kind !== "execute";

export function artsBegan(run: MoveRun): void {
  if (bladeRun(run)) {
    sharpenAir(run);
    trailHour();
  }
}

export function artsLanded(hit: Landed): void {
  closeDark(hit);
  if (hit.kind !== "light" && hit.kind !== "heavy" && hit.kind !== "evade") {
    return;
  }
  countAirBlow(hit);
  lengthenHour();
  wearLoneFoe(hit);
}
