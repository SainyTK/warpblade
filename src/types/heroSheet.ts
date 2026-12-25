/** which drawing of a hero: the base class, or one of its two advanced classes by id */
export type FormId = string;

export interface SheetFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
}

export interface HeroSheet {
  frames: Readonly<Record<string, SheetFrame>>;
}

export type MotionFrame =
  | "idle1"
  | "idle2"
  | "rise"
  | "fall"
  | "land"
  | "evade"
  | "hurt"
  | "down"
  | "run1"
  | "run2"
  | "run3"
  | "run4"
  | "run5"
  | "run6"
  | "run7"
  | "run8";
