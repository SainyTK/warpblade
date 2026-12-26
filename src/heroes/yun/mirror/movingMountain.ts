import { breakFoe, own, tech } from "../../../combat";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { PULLS, PUSHES } from "./moves";
import { RIPPLE_TAG } from "./rippleTag";

const GAIN = 4 / 3;
const WEAR = 0.4;

export interface MountainState {
  handBlow: boolean;
}

export const freshMountain = (): MountainState => ({ handBlow: false });

const big = (foe: Enemy): boolean => foe.elite || foe.rank !== "minion";

const byHand = (move: string): boolean => PUSHES.has(move) || PULLS.has(move);

export function noteHand(spec: HitSpec, run: MoveRun | null): void {
  const ownBlow = run !== null && byHand(run.id) && (run.def.hits?.includes(spec) ?? false);
  own<MountainState>().handBlow = ownBlow || spec.tag === RIPPLE_TAG;
}

export const mountainGain = (foe: Enemy): number =>
  tech("yu_mi_mount") > 0 && big(foe) && own<MountainState>().handBlow ? GAIN : 1;

export function wearMountain(hit: Landed): void {
  if (tech("yu_mi_mount") > 1 && hit.kind === "light" && !hit.killed && big(hit.foe)) {
    breakFoe(hit.foe, WEAR);
  }
}
