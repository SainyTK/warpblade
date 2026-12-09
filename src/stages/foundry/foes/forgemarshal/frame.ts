import { clamp } from "../../../../utils/math";
import type { MarshalPose, Pt } from "./pose";

export const HIP_Y = -15;

export type BodyFrame = (x: number, y: number) => Pt;

export function bodyFrame(p: MarshalPose): BodyFrame {
  return (x, y) => {
    const above = clamp((HIP_Y - y) / 16);
    const sink = y <= HIP_Y ? 1 : clamp(-y / -HIP_Y);
    return [x + p.bend * above, y + p.crouch * sink];
  };
}

export const mapPts = (f: BodyFrame, pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => f(x, y));
