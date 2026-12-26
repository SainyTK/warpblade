import { own, slash, tech } from "../../../../combat";
import type { HitSpec, MoveRun } from "../../../../types/moves";

export interface FollowState {
  followFor: number;
  followRun: MoveRun | null;
}

export const freshFollow = (): FollowState => ({ followFor: 0, followRun: null });

const FOLLOW = { ready: 0.9, power: 1.5, launch: -290 } as const;
const BLOWS: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3", "cut4", "bash", "cleave"]);
const RING = { radius: 42, from: 200, to: -160, width: 17, squash: 0.45, life: 0.24 } as const;

export function followBegan(run: MoveRun): void {
  const state = own<FollowState>();
  if (state.followFor <= 0 || !BLOWS.has(run.id)) {
    return;
  }
  Object.assign(state, { followFor: 0, followRun: run });
  slash(RING);
}

export function followEnded(run: MoveRun): void {
  if (run.def.button === "evade" && tech("al_follow") > 0) {
    own<FollowState>().followFor = FOLLOW.ready;
  }
}

export function followShape(spec: HitSpec, run: MoveRun): HitSpec {
  if (own<FollowState>().followRun !== run) {
    return spec;
  }
  const [, y0, x1, y1] = spec.box;
  return {
    ...spec,
    box: [-x1, y0, x1, y1],
    around: true,
    power: spec.power * FOLLOW.power,
    launch: tech("al_follow") > 1 ? FOLLOW.launch : spec.launch,
  };
}

export function tickFollow(dt: number): void {
  const state = own<FollowState>();
  state.followFor = Math.max(0, state.followFor - dt);
}
