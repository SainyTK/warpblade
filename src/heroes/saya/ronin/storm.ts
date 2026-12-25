import { addObject, own, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { strikeDown } from "./cut";

const DRAWS = { plain: 3, more: 4 } as const;
const SECONDS = 6;
const AFTER = 0.06;
const RADIUS = 30;
const POWER = 2;
const CHEST = 17;

export interface StormState {
  /** draws left that need no charge, and seconds before they fade */
  thunder: number;
  thunderLeft: number;
  /** the next draw came from Thunder Stance */
  boltNext: boolean;
}

export const freshStorm = (): StormState => ({ thunder: 0, thunderLeft: 0, boltNext: false });

export function takeStance(): void {
  const state = own<StormState>();
  state.thunder = tech("sa_rn_stance") > 0 ? DRAWS.more : DRAWS.plain;
  state.thunderLeft = SECONDS;
}

/** a draw out of Thunder Stance: no charge */
export function thunderDraw(): boolean {
  const state = own<StormState>();
  if (state.thunder < 1) {
    return false;
  }
  state.thunder--;
  state.boltNext = true;
  return true;
}

/** at the second rank of Thunder Stance, lightning falls where the cut ends */
export function boltAfterDraw(reach: number): void {
  const state = own<StormState>();
  if (!state.boltNext) {
    return;
  }
  state.boltNext = false;
  if (tech("sa_rn_stance") < 2) {
    return;
  }
  const x = hero.x + hero.face * reach;
  const y = hero.y - CHEST;
  let left = AFTER;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      strikeDown(x, y);
      strikeAround(x, y, RADIUS, { power: POWER, breaks: 1, push: 40 }, { kind: "skill", move: "thunderBolt" });
      return false;
    },
  });
}

export function tickStorm(dt: number): void {
  const state = own<StormState>();
  state.thunderLeft = Math.max(0, state.thunderLeft - dt);
  if (state.thunderLeft <= 0) {
    state.thunder = 0;
  }
}
