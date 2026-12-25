export type Blade = "dusk" | "dawn";

export type BladeMark = Blade | "both";

export const isBladeMark = (tag: string | undefined): tag is BladeMark =>
  tag === "dusk" || tag === "dawn" || tag === "both";
