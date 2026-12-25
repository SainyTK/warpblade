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
