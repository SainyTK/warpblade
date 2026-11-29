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
} as const;
