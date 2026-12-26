import { own, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { inEclipse } from "./halo";

const RADIUS = 58;
const RING = { power: 1.5, breaks: 1, push: 110 } as const;
const UP = 10;
const AIR_STEPS: ReadonlySet<string> = new Set(["airDusk", "airDawn", "twinAir"]);

export interface FallState {
  airStepped: boolean;
}

export const freshFall = (): FallState => ({ airStepped: false });

export const turnsInAir = (move: string): boolean => AIR_STEPS.has(move) && tech("ve_ed_fall") > 0;

export function noteAirStep(run: MoveRun): void {
  if (AIR_STEPS.has(run.id)) {
    own<FallState>().airStepped = true;
  }
}

export function landFromSky(): void {
  const state = own<FallState>();
  const fell = state.airStepped;
  state.airStepped = false;
  if (!fell || !inEclipse() || tech("ve_ed_fall") < 2) {
    return;
  }
  const { x, y } = hero;
  strikeAround(x, y - UP, RADIUS, RING, { kind: "core", move: "fallingSun" });
  vfx({ kind: "ring", x, y: y - UP, ramp: RAMPS.dawn, radius: RADIUS * 1.2, life: 0.26, bend: 0.4 });
  vfx({ kind: "book", book: "groundWave", x, y, ramp: RAMPS.dawn, size: RADIUS * 1.4, life: 0.26 });
  shake(0.12, 1.8);
  sfx.shatter(1.3);
}
