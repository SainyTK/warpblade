export type AtlasRect = readonly [number, number, number, number];

export type AtlasPart =
  | "head"
  | "torso"
  | "upperArm"
  | "forearm"
  | "thigh"
  | "shin"
  | "foot"
  | "coat"
  | "scarfKnot"
  | "scarfTail"
  | "ponytail"
  | "sword"
  | "rearHead"
  | "rearTorso";

export interface AtlasPixels {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

/** repaints a copy of the hero's own generated atlas in place, for a job that has no atlas of its own */
export type AtlasRepaint = (atlas: AtlasPixels) => void;
