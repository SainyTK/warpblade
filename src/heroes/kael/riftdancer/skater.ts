import { own, tech } from "../../../combat";
import { EVADES } from "../../../constants/walk";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { openRifts, type Rift } from "./rifts";

export interface SkateState {
  blinkFrom: number;
  skated: readonly Rift[];
}

export const freshSkate = (): SkateState => ({ blinkFrom: 0, skated: [] });

const THROUGH = 14;
const LEVEL = 34;
const CHEST = 17;

export function skateBegan(run: MoveRun): void {
  if (run.def.button === "evade") {
    Object.assign(own<SkateState>(), { blinkFrom: hero.x, skated: [] });
  }
}

function blinkedThrough(rift: Rift, from: number): boolean {
  const low = Math.max(Math.min(from, hero.x), Math.min(rift.from.x, rift.to.x));
  const high = Math.min(Math.max(from, hero.x), Math.max(rift.from.x, rift.to.x));
  const level = Math.abs((rift.from.y + rift.to.y) / 2 - (hero.y - CHEST)) < LEVEL;
  return level && high - low >= THROUGH;
}

export function tickSkate(): void {
  const rank = tech("k_rift_skate");
  if (rank === 0 || hero.run?.def.button !== "evade") {
    return;
  }
  const state = own<SkateState>();
  if (state.skated.length > 0) {
    return;
  }
  const crossed = openRifts().filter((rift) => rift.warped && blinkedThrough(rift, state.blinkFrom));
  if (crossed.length === 0) {
    return;
  }
  state.skated = crossed;
  hero.evades = Math.min(EVADES.most, hero.evades + 1);
  sfx.chime(5);
  if (rank > 1) {
    for (const rift of crossed) {
      rift.collapse();
    }
  }
}
