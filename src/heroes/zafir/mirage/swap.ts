import { formRamp, heldAhead, own, strikeFoe, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "../shared/blows";
import { pressCartwheel } from "../shared/cartwheel";
import { mirages } from "../shared/mirage";
import { giveMomentum, MOMENTUM } from "../shared/momentum";

const CHEST = 18;
const LINE = { half: 14, power: 1.4 } as const;
const HIDE_SECONDS = 2;

const SWAP_SECONDS = 0.3;

export interface SwapState {
  hideLeft: number;
  swapLeft: number;
}

export const freshSwap = (): SwapState => ({ hideLeft: 0, swapLeft: 0 });

export function tickSwap(dt: number): void {
  const state = own<SwapState>();
  state.hideLeft = Math.max(0, state.hideLeft - dt);
  state.swapLeft = Math.max(0, state.swapLeft - dt);
}

function cutLine(fromX: number, toX: number): void {
  const [left, right] = fromX < toX ? [fromX, toX] : [toX, fromX];
  for (const e of game.enemies) {
    if (e.hp > 0 && e.x >= left - LINE.half && e.x <= right + LINE.half && Math.abs(e.y - hero.y) < CHEST * 2) {
      strikeFoe(e, { power: LINE.power, push: 40, tag: WORLD_TAG }, { kind: "evade", move: "swap", fromX });
    }
  }
}

export function pressSwap(hides: boolean): boolean {
  const all = mirages();
  if (!all.length) {
    return pressCartwheel();
  }
  const target = tech("za_mir_swap") > 1 && heldAhead() < 0 ? all[0] : all[all.length - 1];
  if (!pressCartwheel("swap")) {
    return false;
  }
  own<SwapState>().swapLeft = SWAP_SECONDS;
  const from = { x: hero.x, y: hero.y };
  const to = safeHeroDestination(target.x, target.y);
  Object.assign(hero, { x: to.x, y: to.y, vx: 0, vy: 0 });
  hero.ground = false;
  target.x = from.x;
  target.y = from.y;
  giveMomentum(MOMENTUM.turn);
  if (tech("za_mir_swap") > 0) {
    cutLine(from.x, to.x);
  }
  if (hides) {
    own<SwapState>().hideLeft = HIDE_SECONDS;
  }
  const ramp = formRamp();
  vfx({ kind: "line", x: from.x, y: from.y - CHEST, toX: to.x, toY: to.y - CHEST, width: 4, ramp, life: 0.16 });
  vfx({ kind: "ring", x: to.x, y: to.y - CHEST, ramp, radius: 24, life: 0.2, bend: 0.4 });
  sfx.warp();
  return true;
}
