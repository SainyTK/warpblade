import type { Color } from "../../../types/color";
import { hex } from "../../../utils/color";

export type Pt = readonly [number, number];

export interface Stone {
  base: Pt;
  topple: number;
  shape: readonly Pt[];
  broken: readonly Pt[];
  facet: readonly Pt[];
  cracks: readonly (readonly Pt[])[];
  runes: readonly (readonly Pt[])[];
}

export const GATE_STONE: Readonly<Record<"lit" | "body" | "shade" | "deep" | "outline", Color>> = {
  lit: hex("#8d82ad"),
  body: hex("#574d74"),
  shade: hex("#3b3355"),
  deep: hex("#241d38"),
  outline: hex("#0d0916"),
};

export const TEAR = { x: 0, y: -24, half: 21, width: 6.4, hotter: 2.2, point: 0.62 } as const;

export const OUTER_STONE: Stone = {
  base: [-13, 0],
  topple: -1,
  shape: [
    [-19, 0],
    [-20, -13],
    [-17, -29],
    [-12, -43],
    [-5, -52],
    [-3, -47],
    [-8, -37],
    [-10, -24],
    [-10, -11],
    [-8, 0],
  ],
  broken: [
    [-19, 0],
    [-20, -13],
    [-17, -28],
    [-14, -31],
    [-13, -36],
    [-9, -33],
    [-10, -24],
    [-10, -11],
    [-8, 0],
  ],
  facet: [
    [-19, 0],
    [-20, -13],
    [-17, -29],
    [-14, -30],
    [-15.5, -14],
    [-14, 0],
  ],
  cracks: [
    [
      [-18, -20],
      [-14, -17],
      [-15, -12],
      [-11, -8],
    ],
    [
      [-10, -27],
      [-14, -24],
      [-13, -20],
      [-17, -15],
    ],
    [
      [-18, -6],
      [-14, -8],
      [-12, -3],
      [-9, -4],
    ],
  ],
  runes: [
    [
      [-14, -26],
      [-12, -28],
      [-12, -23],
    ],
    [
      [-14, -19],
      [-12.5, -17],
      [-14, -15],
    ],
  ],
};

export const INNER_STONE: Stone = {
  base: [12, 0],
  topple: 1,
  shape: [
    [8, 0],
    [9, -10],
    [9, -21],
    [7, -31],
    [3, -39],
    [6, -43],
    [12, -35],
    [16, -23],
    [18, -10],
    [17, 0],
  ],
  broken: [
    [8, 0],
    [9, -10],
    [9, -20],
    [11, -23],
    [13, -21],
    [16, -22],
    [18, -10],
    [17, 0],
  ],
  facet: [
    [13, 0],
    [14, -11],
    [13, -22],
    [16, -22],
    [18, -10],
    [17, 0],
  ],
  cracks: [
    [
      [9, -15],
      [13, -13],
      [12, -8],
      [17, -5],
    ],
    [
      [16, -20],
      [12, -18],
      [14, -13],
    ],
    [
      [9, -5],
      [12, -4],
      [14, -1],
    ],
  ],
  runes: [
    [
      [11, -27],
      [12.5, -25],
      [11, -22],
    ],
    [
      [12, -13],
      [14, -13],
    ],
  ],
};

export const RUBBLE: readonly (readonly Pt[])[] = [
  [
    [-23, 0],
    [-21, -4],
    [-16, -5],
    [-13, 0],
  ],
  [
    [-9, 0],
    [-7, -3],
    [-3, -3],
    [-1, 0],
  ],
  [
    [2, 0],
    [4, -4],
    [8, -3],
    [10, 0],
  ],
  [
    [14, 0],
    [17, -5],
    [21, -3],
    [22, 0],
  ],
];
