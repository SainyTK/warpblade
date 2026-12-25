import { heroInputLag } from "../game/coopHooks";

const MOST = 0.16;
const PICTURE_DELAY = 0.034;

export function pressLag(): number {
  const roundTrip = heroInputLag();
  return roundTrip > 0 ? Math.min(MOST, roundTrip + PICTURE_DELAY) : 0;
}
