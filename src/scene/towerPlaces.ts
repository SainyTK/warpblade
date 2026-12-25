import { TAU } from "../utils/math";

export type Roof = "broken" | "worn" | "spire" | "battlement" | "shell";

export type Tower = readonly [x: number, width: number, top: number, roof?: Roof];

export const RUIN_TOWERS: readonly Tower[] = [
  [14, 22, 70],
  [58, 14, 92],
  [96, 18, 60],
  [150, 26, 54],
  [196, 12, 88],
  [232, 20, 66],
  [292, 18, 80],
  [346, 14, 84, "broken"],
  [378, 24, 58, "worn"],
  [430, 12, 96, "worn"],
  [462, 20, 72, "broken"],
  [516, 28, 50, "broken"],
  [566, 14, 90, "worn"],
  [602, 20, 64, "worn"],
];

const MERLON = 6;
const MERLON_DEEP = 4;
const SHELL_STEP = 4;

export function roofRow(tower: Tower, x: number, broken: boolean): number {
  const [tx, width, top, roof = broken ? "broken" : "worn"] = tower;
  const from = Math.abs(x - (tx + width / 2));
  if (roof === "broken") return Math.floor(top + from * 1.4 + (x > tx + width * 0.6 ? 10 : 0));
  if (roof === "worn") return Math.floor(top + from * 0.4);
  if (roof === "spire") return Math.floor(top + from * 3.2);
  if (roof === "battlement") return top + (Math.floor((x - tx) / (MERLON / 2)) % 2 ? MERLON_DEEP : 0);
  const step = Math.floor((x - tx) / SHELL_STEP);
  return Math.floor(top + 11 + 6 * Math.sin(step * 1.9 + tx) + 5 * Math.sin(((x - tx) / width) * TAU));
}
