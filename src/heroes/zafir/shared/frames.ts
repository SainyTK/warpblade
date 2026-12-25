import type { FrameSpec } from "../../../types/moves";

export function loopFrames(frames: readonly string[], every: number, from: number, until: number): FrameSpec[] {
  const count = Math.ceil((until - from) / every);
  return Array.from({ length: count }, (_, i) => ({ at: from + i * every, frame: frames[i % frames.length] }));
}
