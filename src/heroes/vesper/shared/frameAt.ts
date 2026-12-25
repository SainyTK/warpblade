import type { FrameSpec } from "../../../types/moves";

/** the drawing a move shows at a moment of its timeline */
export function frameAt(frames: readonly FrameSpec[], t: number): FrameSpec {
  let current = frames[0];
  for (const f of frames) {
    if (f.at <= t) {
      current = f;
    }
  }
  return current;
}
