export const FALL = { warn: 1.25, drop: 0.34, from: -20 } as const;

export interface FallenStar {
  x: number;
  y: number;
  t: number;
  wait: number;
  state: "away" | "falling" | "resting";
  seed: number;
}
