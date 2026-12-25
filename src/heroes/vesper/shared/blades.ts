export type Blade = "dusk" | "dawn";

/** what a blow marks: one blade, both, or nothing */
export type BladeMark = Blade | "both";

export const otherBlade = (blade: Blade): Blade => (blade === "dusk" ? "dawn" : "dusk");

export const isBladeMark = (tag: string | undefined): tag is BladeMark =>
  tag === "dusk" || tag === "dawn" || tag === "both";
