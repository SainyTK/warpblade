import { addObject, boxFrom, ghost, kit, own, slash, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import { BLACK } from "./look";
import { PULLS, PUSHES } from "./moves";
import { RIPPLE_TAG } from "./rippleTag";

const AFTER = 0.14;
const MORE = 3;

export interface RippleState {
  ripples: number;
}

export const freshRipple = (): RippleState => ({ ripples: 0 });

export function readyRipples(): void {
  const rank = tech("yu_mi_ripple");
  if (rank > 0) {
    own<RippleState>().ripples = rank > 1 ? MORE : 1;
  }
}

function strikeAgain(run: MoveRun): void {
  const ramp = PULLS.has(run.id) ? BLACK : undefined;
  ghost();
  slash({ radius: 40, from: 150, to: -50, width: 12, squash: 0.5, ramp });
  for (const spec of run.def.hits ?? []) {
    const { box, power, breaks, push, pull, launch, spike, around, weight } = kit().shape?.(spec, run) ?? spec;
    strike(
      boxFrom(hero.x, hero.y, hero.face, box),
      { power: power * run.fresh * run.power, breaks, push, pull, launch, spike, around, weight, tag: RIPPLE_TAG },
      { kind: run.def.button, move: run.id },
    );
  }
}

export function ripple(run: MoveRun): void {
  const state = own<RippleState>();
  const blow = run.def.hits?.[0];
  if (state.ripples < 1 || !blow || !(PUSHES.has(run.id) || PULLS.has(run.id))) {
    return;
  }
  state.ripples--;
  let left = blow.at + AFTER;
  addObject({
    tag: RIPPLE_TAG,
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      strikeAgain(run);
      return false;
    },
  });
}
