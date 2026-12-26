import { GROUND } from "../../../constants/stage";

export const MIRROR = { half: 10, tall: 46, holds: 6, rests: 11, turn: 0.22, reach: 34 } as const;

export const MIRROR_PLACES = [
  { x: 176, y: GROUND },
  { x: 352, y: GROUND },
  { x: 528, y: GROUND },
  { x: 704, y: GROUND },
] as const;

export interface StandingMirror {
  x: number;
  y: number;
  state: "ready" | "turned" | "spent";
  t: number;
  face: number;
  caught: number;
}
