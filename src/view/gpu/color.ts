import { Vector3 } from "three";
import type { Color } from "../../types/color";
import type { VfxRamp } from "../../types/stageView";

export function setColor(out: Vector3, c: Color): Vector3 {
  return out.set(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);
}

export const rampVectors = (): Vector3[] => [new Vector3(), new Vector3(), new Vector3(), new Vector3()];

export function setRamp(out: Vector3[], ramp: VfxRamp): void {
  for (let i = 0; i < 4; i++) {
    setColor(out[i], ramp[i]);
  }
}
