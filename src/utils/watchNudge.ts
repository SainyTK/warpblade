import type { PixelBox } from "../types/layout";

const overlaps = (a: PixelBox, b: PixelBox, gap: number): boolean =>
  a.left < b.right + gap && a.right + gap > b.left && a.top < b.bottom + gap && a.bottom + gap > b.top;

const shifted = (box: PixelBox, x: number): PixelBox => ({ ...box, left: box.left + x, right: box.right + x });

export function watchNudge(
  watch: PixelBox,
  clock: PixelBox,
  column: PixelBox,
  tabs: readonly PixelBox[],
  gap: number,
): { x: number; y: number } {
  const x = overlaps(watch, column, gap) ? column.right + gap - watch.left : 0;
  const moved = shifted(clock, x);
  let y = 0;
  for (const tab of tabs) {
    if (overlaps(moved, tab, gap)) y = Math.max(y, tab.bottom + gap - moved.top);
  }
  return { x, y };
}
