import { GROUND } from "../../../constants/stage";

export interface CombSite {
  x: number;
  y: number;
  hangs: boolean;
}

export const COMB = { half: 11, tall: 26 } as const;

export const COMB_SITES: readonly CombSite[] = [
  { x: 176, y: GROUND, hangs: false },
  { x: 350, y: 138, hangs: true },
  { x: 530, y: 138, hangs: true },
  { x: 704, y: GROUND, hangs: false },
];
