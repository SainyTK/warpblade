import type { Effect } from "./effect";

export interface RiftEventStage {
  crystalX: number;
  width: number;
  level: number;
  range(from: number, to: number): number;
  chance(share: number): boolean;
}

export interface RiftEvent {
  id: string;
  name: string;
  begin(stage: RiftEventStage): Effect;
}
