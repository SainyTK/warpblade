import type { ArtBox } from "../types/layout";

let reach = 0;
let watch: ArtBox | null = null;

export function setHudReach(artRows: number): void {
  reach = Math.max(0, Math.ceil(artRows));
}

export const hudReach = (): number => reach;

export function setWatchReach(box: ArtBox | null): void {
  watch = box;
}

export const watchReach = (): ArtBox | null => watch;
