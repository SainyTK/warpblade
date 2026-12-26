import { formRamp, own, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import type { Landed } from "../../../../types/moves";
import { vfx } from "../../../../vfx";

const UNDER = { half: 36, up: 6, down: 64 } as const;
const PUSH = { power: 0.6, breaks: 0, push: 220, around: true, weight: "light" } as const;

export const STAIR_MOVE = "stair";

export interface StairState {
  jumpsSeen: number;
  thirdGiven: boolean;
}

export const freshStair = (): StairState => ({ jumpsSeen: 0, thirdGiven: false });

function throwUnder(): readonly Landed[] {
  const { x, y } = hero;
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: UNDER.half, life: 0.22, bend: 0.25 });
  vfx({ kind: "book", book: "groundWave", x, y: y + 4, ramp: formRamp(), size: UNDER.half * 1.8, life: 0.2 });
  return strike([x - UNDER.half, y - UNDER.up, x + UNDER.half, y + UNDER.down], PUSH, {
    kind: "core",
    move: STAIR_MOVE,
  });
}

export function tickStair(): void {
  const state = own<StairState>();
  const climbed = hero.jumps > state.jumpsSeen;
  state.jumpsSeen = hero.jumps;
  if (hero.ground || !climbed || tech("yu_stair") === 0) {
    return;
  }
  if (tech("yu_stair") > 1) {
    throwUnder();
  }
  if (!state.thirdGiven) {
    state.thirdGiven = true;
    hero.jumps--;
    state.jumpsSeen = hero.jumps;
  }
}

export function landStair(): void {
  Object.assign(own<StairState>(), freshStair());
}
