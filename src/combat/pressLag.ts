import { heroInputLag } from "../game/coopHooks";

const MOST = 0.16;
const PICTURE_DELAY = 0.034;

/**
 * How long ago the player really pressed: 0 in solo play and for a room's host. A guest sees the fight late and their
 * press arrives late, so a kit that judges a press against a clock takes this off first. It is capped, so a slow link
 * never makes timing free.
 */
export function pressLag(): number {
  const roundTrip = heroInputLag();
  return roundTrip > 0 ? Math.min(MOST, roundTrip + PICTURE_DELAY) : 0;
}
