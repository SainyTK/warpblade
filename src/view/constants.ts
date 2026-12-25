import { FH, FW, RES } from "../constants/stage";

export const VIEW = { width: FW, height: FH, res: RES } as const;

export const LAYER_ORDER = { back: 0, body: 1, front: 2 } as const;

export const ORDER = {
  layerStep: 100_000,
  ghost: 0,
  sprite: 20_000,
  effect: 40_000,
} as const;

export const PASS = { base: 0, sprite: 1, effect: 2 } as const;

export const LIFE = {
  book: 0.25,
  arc: 0.2,
  line: 0.16,
  ring: 0.3,
  sparks: 0.32,
  trail: 0.12,
} as const;

export const SPARKS = { most: 400, lengthPerSpeed: 0.022, minLength: 1, spread: 50 } as const;

export const RINGS = { most: 6, bendPixels: 7, bendWidth: 0.22 } as const;

export const PUNCH = { rise: 0.18 } as const;

export const HUSH = { rise: 0.12, fall: 0.3 } as const;

export const BLOOM = { strength: 0.42, scale: 4, bleachFloor: 180 / 255 } as const;

export const IMPACT = { ink: 0x0b0714, light: 0xfff6ea } as const;

export const SPEED_LINES = { rays: 120, rate: 30, inner: 0.42 } as const;

export const GHOST = { alpha: 0.9, fill: 0.45 } as const;

export const CROWD = { reach: 18, alpha: 0.6, erode: 0.14, width: 0.6, sparks: 0.4 } as const;

export const TRAIL = { points: 48 } as const;
