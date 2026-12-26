import { formRamp, own, strikeAround, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

const SECONDS = 2;
const PLACE = 16;
const SHOWN_EVERY = 0.7;
const CHEST = 18;
const THROW = { radius: 74, power: 0.8, breaks: 0.5, push: 260 } as const;

export interface PineState {
  rootX: number;
  rooted: number;
  warded: boolean;
  wardShown: number;
}

export const freshPine = (): PineState => ({ rootX: 0, rooted: 0, warded: false, wardShown: 0 });

function showWard(state: PineState, dt: number): void {
  state.wardShown -= dt;
  if (state.wardShown <= 0) {
    state.wardShown = SHOWN_EVERY;
    const { x, y } = hero;
    vfx({ kind: "ring", x, y: y - CHEST, ramp: formRamp(), radius: 24, life: SHOWN_EVERY, bend: 0.12, layer: "back" });
  }
}

export function tickPine(dt: number): void {
  if (tech("yu_pine") === 0) {
    return;
  }
  const state = own<PineState>();
  if (state.warded) {
    showWard(state, dt);
    return;
  }
  if (Math.abs(hero.x - state.rootX) > PLACE || hero.state === "hurt") {
    Object.assign(state, { rootX: hero.x, rooted: 0 });
    return;
  }
  state.rooted += dt;
  if (state.rooted >= SECONDS) {
    Object.assign(state, { warded: true, wardShown: 0 });
    sfx.chime(5);
  }
}

export function pineMeets(blow: FoeBlow): BlowAnswer {
  const state = own<PineState>();
  if (!state.warded || blow.red) {
    return null;
  }
  Object.assign(state, { warded: false, rooted: 0 });
  const y = hero.y - CHEST;
  vfx({ kind: "ring", x: hero.x, y, ramp: formRamp(), radius: 40, life: 0.24, bend: 0.6 });
  sfx.block();
  if (tech("yu_pine") > 1) {
    vfx({ kind: "book", book: "burstHeavy", x: hero.x, y, ramp: formRamp(), size: 80, life: 0.22 });
    strikeAround(hero.x, y, THROW.radius, THROW, { kind: "core", move: "ward" });
  }
  return { kind: "stop" };
}
