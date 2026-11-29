import { SIDE_STYLE } from "../constants/defense";
import type { DefenseSide } from "../types/defense";

const EVERY_SIDE = Object.keys(SIDE_STYLE).length;

export function sidesText(sides: readonly DefenseSide[]): string {
  if (new Set(sides).size >= EVERY_SIDE) return "every side";
  const named = sides.map((side) => `the ${SIDE_STYLE[side].label}`);
  const last = named.pop();
  return named.length ? `${named.join(", ")} and ${last}` : (last ?? "");
}
