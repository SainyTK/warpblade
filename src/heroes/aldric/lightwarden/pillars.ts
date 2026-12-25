import { addObject, formRamp, strikeFoe, tech } from "../../../combat";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { hallowedFoes } from "./hallowed";

const AGAIN_AFTER = 0.16;
const LIFT = -300;
const PILLAR_SIZE = 64;

function pillarOn(e: Enemy, power: number, breaks: number): void {
  const [cx] = enemyCenter(e);
  const [, top, , bottom] = enemyBox(e);
  vfx({
    kind: "book",
    book: "pillar",
    x: cx,
    y: (top + bottom) / 2 - 10,
    ramp: formRamp(),
    size: PILLAR_SIZE,
    stretch: 1.6,
    life: 0.32,
    face: hero.face,
  });
  strikeFoe(
    e,
    { power, breaks, launch: tech("al_lw_pillar") > 1 ? LIFT : undefined, weight: "heavy" },
    { kind: "core", move: "pillar", fromX: cx },
  );
}

/** a pillar of light on every foe over hallowed ground */
export function callPillars(power: number, breaks: number): void {
  const foes = hallowedFoes();
  if (foes.length === 0) {
    return;
  }
  for (const e of foes) {
    pillarOn(e, power, breaks);
  }
  shake(0.14, 2);
  sfx.thunder();
  if (tech("al_lw_pillar") === 0) {
    return;
  }
  let wait = AGAIN_AFTER;
  addObject({
    step(dt) {
      wait -= dt;
      if (wait > 0) {
        return true;
      }
      for (const e of foes.filter((f) => f.hp > 0)) {
        pillarOn(e, power * 0.6, 0);
      }
      return false;
    },
  });
}
