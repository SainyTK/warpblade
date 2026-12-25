import { GROUND } from "../../../constants/stage";
import type { StrikeShape, StrikeZone } from "../../../types/bossFight";
import type { Enemy } from "../../../types/enemy";
import { clampStageX } from "../../adventure";
import { hero } from "../../state";

type Reach = Pick<StrikeZone, "delay" | "ripple"> & { near: number; far: number; shape: StrikeShape };

const side = (x: number, dir: number, { near, far, ...zone }: Reach): StrikeZone => ({
  ...zone,
  from: x + dir * near,
  to: x + dir * far,
});

export const ahead = (e: Enemy, reach: Reach): StrikeZone[] => [side(e.x, e.face, reach)];

export const behind = (e: Enemy, reach: Reach): StrikeZone[] => [side(e.x, -e.face, reach)];

export const bothSides = (x: number, reach: Reach): StrikeZone[] => [side(x, -1, reach), side(x, 1, reach)];

/** both sides at once, running from the far ends in */
export const closingIn = (x: number, { near, far, ...zone }: Reach): StrikeZone[] =>
  bothSides(x, { ...zone, near: far, far: near });

export const spot = (x: number, half: number, shape: StrikeShape = "tall"): StrikeZone => ({
  from: x - half,
  to: x + half,
  shape,
});

export const heroSpot = (margin: number): number => clampStageX(hero.x, margin);

export interface Tiles {
  count: number;
  width: number;
  /** which tiles light: 0 the even ones, 1 the odd ones */
  odd: number;
}

/** every second tile of a row laid with the hero over its middle tile */
export function tilesAt(x: number, { count, width, odd }: Tiles): StrikeZone[] {
  const first = x - (count * width) / 2;
  return Array.from({ length: count }, (_, i) => i)
    .filter((i) => i % 2 === odd)
    .map((i) => ({ from: first + i * width, to: first + (i + 1) * width, shape: "tall" }));
}

/** a row of tiles that strike one after the other, starting from the side `dir` points away from */
export function march(x: number, dir: number, o: { count: number; width: number; beat: number }): StrikeZone[] {
  const first = x - (dir * o.count * o.width) / 2;
  return Array.from({ length: o.count }, (_, i) => ({
    from: first + dir * i * o.width,
    to: first + dir * (i + 1) * o.width,
    shape: "tall",
    delay: i * o.beat,
  }));
}

export const heroOnFloor = (): boolean => hero.y >= GROUND - 1;
