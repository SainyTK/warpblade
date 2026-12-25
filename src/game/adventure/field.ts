import { FIELD } from "../../constants/defense";
import { cropOf } from "../../stages/geometry";
import type { Approach } from "../../types/campaign";
import type { Platform } from "../../types/world";

export interface Field {
  width: number;
  center: number;
  platforms: readonly Platform[];
}

const overlaps = (p: Platform, x0: number, x1: number): boolean => p.x1 > x0 && p.x0 < x1;

const mirrored = (p: Platform, center: number): Platform => ({ x0: 2 * center - p.x1, x1: 2 * center - p.x0, y: p.y });

function onBothSides(platforms: readonly Platform[], center: number): Platform[] {
  const west = platforms.filter((p) => p.x1 < center);
  const east = platforms.filter((p) => p.x0 > center);
  if (west.length && east.length) return [...platforms];
  return [...platforms, ...platforms.map((p) => mirrored(p, center))].sort((a, b) => a.x0 - b.x0);
}

export function buildField(approach: Approach): Field {
  const crop = cropOf(approach);
  const width = approach.length - crop * 2;
  const center = Math.round(width / 2);
  const fitting = approach.slabs
    .map((slab) => ({ x0: slab.x0 - crop, x1: slab.x1 - crop, y: slab.y }))
    .filter(
      (slab) =>
        !overlaps(slab, center - FIELD.crystalClear, center + FIELD.crystalClear) &&
        slab.x0 >= FIELD.edgeClear &&
        slab.x1 <= width - FIELD.edgeClear,
    );
  return { width, center, platforms: onBothSides(fitting, center) };
}
