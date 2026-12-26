import { GROUND } from "../../../constants/stage";

export interface SwordSite {
  x: number;
  y: number;
  lean: number;
}

export const SWORD_SITES: readonly SwordSite[] = [
  { x: 132, y: GROUND, lean: 0.12 },
  { x: 318, y: GROUND, lean: -0.1 },
  { x: 562, y: GROUND, lean: 0.1 },
  { x: 748, y: GROUND, lean: -0.12 },
];
