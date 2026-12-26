import type { Landed, MoveRun } from "../../../../types/moves";
import { freshStair, type StairState, tickStair } from "./cloudStair";
import { heightGain } from "./craneHeight";
import { type DoorState, feedFromBroken, freshDoor, holdDoors } from "./openDoor";
import { freshPine, type PineState, tickPine } from "./rootedPine";
import { mindGain, payHalf } from "./stillMind";

export { landStair, STAIR_MOVE } from "./cloudStair";
export { feedFromHeight } from "./craneHeight";
export { leaveRobe } from "./emptyRobe";
export { pineMeets } from "./rootedPine";

export interface ArtsState extends StairState, PineState, DoorState {}

export const freshArts = (): ArtsState => ({ ...freshStair(), ...freshPine(), ...freshDoor() });

export const artsBegan = (run: MoveRun): void => payHalf(run);

export const artsGain = (): number => mindGain() * heightGain();

export const artsLanded = (hit: Landed): void => feedFromBroken(hit);

export function tickArts(dt: number): void {
  tickStair();
  tickPine(dt);
  holdDoors();
}
