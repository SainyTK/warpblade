import type { BlowKind } from "./moves";
import type { Box } from "./world";

export interface DeviceBlow {
  kind: BlowKind;
  face: number;
}

export interface StageDevice {
  box(): Box;
  ready(): boolean;
  struck(blow: DeviceBlow): void;
}
