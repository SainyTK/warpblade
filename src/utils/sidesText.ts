import { SIDE_STYLE } from "../constants/defense";
import type { DefenseSide } from "../types/defense";

const SIDE_ORDER = Object.keys(SIDE_STYLE) as DefenseSide[];

export function sidesText(sides: readonly DefenseSide[]): string {
  const ordered = SIDE_ORDER.filter((side) => sides.includes(side));
  if (ordered.length >= SIDE_ORDER.length) return "every side";
  const named = ordered.map((side) => `the ${SIDE_STYLE[side].label}`);
  const last = named.pop();
  return named.length ? `${named.join(", ")} and ${last}` : (last ?? "");
}
