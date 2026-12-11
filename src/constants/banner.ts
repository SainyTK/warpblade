import type { BannerPriority } from "../types/banner";

export const BANNER_RANK: Readonly<Record<BannerPriority, number>> = {
  note: 0,
  build: 1,
  threat: 2,
  alarm: 3,
  outcome: 4,
};

export const BANNER_QUEUE = {
  size: 3,
  maxAgeSeconds: 4,
  replaceAfterSeconds: 1,
  cutsInFrom: "alarm",
} as const;

/** art pixels kept between the HUD's bottom edge and the banner plate when the HUD sits over the stage */
export const BANNER_BELOW_HUD = 4;

/** art pixels kept clear above the floating crystal's top, which stands above the hero's head */
export const BANNER_ABOVE_CRYSTAL = 2;

/** the smallest banner font, in CSS pixels, and the step it shrinks by until the plate fits above the crystal */
export const BANNER_FONT = { least: 12, step: 1 } as const;
