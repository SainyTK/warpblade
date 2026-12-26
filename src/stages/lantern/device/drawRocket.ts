import { disc, glow, hairline, place } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import type { Point } from "../../../types/world";
import { WHITE } from "../../../utils/color";

const TAIL = 12;

export function drawRocket(at: Point, next: Point, paint: Ramp): void {
  const far = Math.hypot(next.x - at.x, next.y - at.y) || 1;
  const dx = (next.x - at.x) / far;
  const dy = (next.y - at.y) / far;
  place();
  for (const aside of [-0.5, 0, 0.5]) {
    hairline(at.x - dx * TAIL - dy * aside, at.y - dy * TAIL + dx * aside, at.x, at.y, paint[2], (u) => u);
  }
  disc(at.x, at.y, 2.4, paint[1], 1);
  disc(at.x + dx, at.y + dy, 1.3, WHITE, 1);
  glow(at.x, at.y, 12, paint[2], 0.6);
}
