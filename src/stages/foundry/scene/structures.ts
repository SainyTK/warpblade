export type HallShape = "stack" | "hall" | "saw" | "dome" | "furnace";

export interface Hall {
  shape: HallShape;
  x0: number;
  x1: number;
  top: number;
}

export interface Stalactite {
  x: number;
  length: number;
  half: number;
}

export interface Fall {
  x: number;
  half: number;
  from: number;
}

const hall = (shape: HallShape, x0: number, x1: number, top: number): Hall => ({ shape, x0, x1, top });

export const STALACTITES: readonly Stalactite[] = [
  { x: 22, length: 22, half: 5 },
  { x: 48, length: 11, half: 3 },
  { x: 92, length: 30, half: 6 },
  { x: 119, length: 13, half: 3 },
  { x: 168, length: 19, half: 5 },
  { x: 206, length: 34, half: 7 },
  { x: 233, length: 11, half: 3 },
  { x: 282, length: 25, half: 6 },
  { x: 307, length: 14, half: 4 },
  { x: 338, length: 27, half: 6 },
  { x: 371, length: 12, half: 3 },
  { x: 404, length: 20, half: 5 },
  { x: 447, length: 33, half: 7 },
  { x: 476, length: 14, half: 4 },
  { x: 521, length: 24, half: 6 },
  { x: 556, length: 10, half: 3 },
  { x: 590, length: 29, half: 6 },
  { x: 622, length: 16, half: 4 },
];

export const FALLS: readonly Fall[] = [
  { x: 66, half: 2.2, from: 0 },
  { x: 252, half: 3, from: 0 },
  { x: 141, half: 1.2, from: 0.5 },
  { x: 388, half: 2.6, from: 0 },
  { x: 502, half: 1.8, from: 0 },
  { x: 458, half: 1.4, from: 0.6 },
];

export const FAR_HALLS: readonly Hall[] = [
  hall("stack", 8, 15, 58),
  hall("saw", 17, 56, 88),
  hall("stack", 40, 46, 46),
  hall("hall", 82, 130, 82),
  hall("stack", 100, 107, 36),
  hall("stack", 116, 122, 52),
  hall("dome", 150, 196, 70),
  hall("stack", 203, 211, 40),
  hall("saw", 214, 250, 86),
  hall("stack", 261, 268, 50),
  hall("hall", 274, 318, 90),
  hall("stack", 295, 301, 32),
  hall("saw", 330, 372, 84),
  hall("stack", 350, 357, 42),
  hall("dome", 380, 420, 74),
  hall("stack", 428, 436, 34),
  hall("hall", 440, 490, 86),
  hall("stack", 462, 468, 54),
  hall("saw", 504, 548, 90),
  hall("stack", 530, 538, 44),
  hall("stack", 556, 562, 60),
  hall("dome", 572, 616, 66),
  hall("stack", 622, 629, 40),
];

export const NEAR_HALLS: readonly Hall[] = [
  hall("hall", -4, 40, 106),
  hall("stack", 58, 71, 78),
  hall("saw", 118, 168, 108),
  hall("furnace", 182, 232, 96),
  hall("hall", 248, 300, 104),
  hall("stack", 303, 316, 72),
  hall("furnace", 332, 378, 100),
  hall("stack", 394, 406, 68),
  hall("hall", 414, 462, 102),
  hall("saw", 474, 520, 106),
  hall("stack", 532, 546, 82),
  hall("furnace", 558, 606, 94),
  hall("hall", 614, 640, 108),
];

export const BRIDGE = { y: 98, depth: 5, panel: 10 } as const;

const chimneysOf = (halls: readonly Hall[]): (readonly [number, number])[] =>
  halls.filter((h) => h.shape === "stack").map((h) => [(h.x0 + h.x1) / 2, h.top] as const);

export const FAR_CHIMNEYS = chimneysOf(FAR_HALLS);
export const NEAR_CHIMNEYS = chimneysOf(NEAR_HALLS);
