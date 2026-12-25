import { formRamp, ghost, heldDirection, own, start, strike } from "../../../combat";
import { game, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Button, Landed } from "../../../types/moves";
import { vfx } from "../../../vfx";

const SECONDS = 2.4;
const MOST_CUTS = 6;
const STEP = 56;
const OVER = 20;
const HALF = 15;
const POWER = 4;
const CHEST = 17;

interface Cut {
  x0: number;
  x1: number;
  y: number;
}

export interface StillState {
  still: { left: number; cuts: Cut[] } | null;
}

export const freshStill = (): StillState => ({ still: null });

export const stilled = (): boolean => own<StillState>().still !== null;

export function beginStillness(more = 0): void {
  own<StillState>().still = { left: SECONDS + more, cuts: [] };
  const ramp = formRamp();
  vfx({ kind: "hush", life: SECONDS + more + 0.6, amount: 0.8 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.3, color: ramp[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.5 });
  sfx.ultimate(3);
}

function placeCut(): void {
  const still = own<StillState>().still;
  if (!still) {
    return;
  }
  const dir = heldDirection() || hero.face;
  const from = hero.x;
  const to = safeHeroDestination(from + dir * STEP, hero.y);
  const y = hero.y - CHEST;
  ghost(still.left + 0.3);
  Object.assign(hero, { x: to.x, y: to.y, face: dir, vx: 0 });
  still.cuts.push({ x0: from - dir * OVER, x1: to.x + dir * OVER, y });
  vfx({
    kind: "line",
    x: from - dir * OVER,
    y,
    toX: to.x + dir * OVER,
    toY: y,
    width: 2,
    ramp: formRamp(),
    life: still.left + 0.4,
  });
  sfx.swing(1.45);
  start("stillCut", { face: dir });
}

function finish(): void {
  const still = own<StillState>().still;
  if (!still) {
    return;
  }
  if (still.cuts.length === 0) {
    placeCut();
  }
  still.left = 0;
  start("stillEnd");
}

/** inside Stillness J places a cut and K lets them all land */
export function pressStill(button: Button): boolean {
  const still = own<StillState>().still;
  if (!still) {
    return false;
  }
  if (button === "light" && still.cuts.length < MOST_CUTS) {
    placeCut();
    if (still.cuts.length >= MOST_CUTS) {
      finish();
    }
  }
  if (button === "heavy") {
    finish();
  }
  return true;
}

export function tickStill(dt: number): void {
  const still = own<StillState>().still;
  if (!still || still.left <= 0) {
    return;
  }
  still.left -= dt;
  game.slow = Math.max(game.slow, 0.1);
  hero.inv = Math.max(hero.inv, 0.1);
  if (still.left <= 0) {
    finish();
  }
}

/** every placed cut lands at once */
export function landCuts(power = POWER): Landed[] {
  const state = own<StillState>();
  const cuts = state.still?.cuts ?? [];
  state.still = null;
  const ramp = formRamp();
  const hits = cuts.flatMap((cut) => {
    vfx({ kind: "line", x: cut.x0, y: cut.y, toX: cut.x1, toY: cut.y, width: 8, ramp, life: 0.26 });
    return strike(
      [Math.min(cut.x0, cut.x1), cut.y - HALF, Math.max(cut.x0, cut.x1), cut.y + HALF],
      { power, breaks: 1, push: 60, weight: "crush" },
      { kind: "burst", move: "stillness" },
    );
  });
  vfx({ kind: "impactFrame", life: 0.07 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 120, life: 0.45, bend: 0.9 });
  shake(0.35, 4.5);
  sfx.boom();
  return hits;
}
