import { addObject, formRamp, strike, tech } from "../../../combat";
import { character, hero } from "../../../game/state";
import { dust } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Box } from "../../../types/world";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";
import { GROWN, shatter, spendSlab } from "./rock";
import { raiseSlab, SLAB_SCALE, type Slab, slabsIn } from "./slabs";

const ROLL = { speed: 380, reach: 160, half: 9, height: 30, power: 2.6, breaks: 2, push: 200, launch: -120 } as const;
const BOULDER = { most: 4, size: 0.35, reach: 60, launch: -280 } as const;
const SPIN = 900;

interface Rolling {
  x: number;
  y: number;
  face: number;
  gone: number;
  grown: number;
}

const sizeOf = (stone: Rolling): number => 1 + BOULDER.size * stone.grown;

const boxOf = (stone: Rolling): Box => {
  const half = ROLL.half * sizeOf(stone);
  return [stone.x - half, stone.y - ROLL.height * sizeOf(stone), stone.x + half, stone.y];
};

function gather(stone: Rolling): void {
  if (tech("br_es_boulder") === 0) {
    return;
  }
  for (const slab of slabsIn(boxOf(stone))) {
    spendSlab(slab);
    stone.grown = Math.min(BOULDER.most, stone.grown + 1);
    dust(slab.x, slab.y, 8);
    vfx({
      kind: "ring",
      x: stone.x,
      y: stone.y - ROLL.height / 2,
      ramp: formRamp(),
      radius: 20 * sizeOf(stone),
      life: 0.2,
      bend: 0.5,
    });
    sfx.block();
  }
}

function stop(stone: Rolling): void {
  const deep = stone.grown > 0 && tech("br_es_boulder") > 1;
  shatter(stone.x, stone.y, stone.face, stone.grown);
  if (deep) {
    shatter(stone.x, stone.y, -stone.face, stone.grown);
  }
  if (tech("br_es_tackle") > 1) {
    raiseSlab(stone.x, stone.y);
  }
}

function crush(stone: Rolling, struck: Set<Enemy>): boolean {
  const deep = stone.grown > 0 && tech("br_es_boulder") > 1;
  const hits = strike(
    boxOf(stone),
    {
      power: ROLL.power * (1 + GROWN.power * stone.grown),
      breaks: ROLL.breaks,
      push: ROLL.push,
      launch: deep ? BOULDER.launch : ROLL.launch,
      around: true,
    },
    { kind: "heavy", move: "roll", but: struck, fromX: stone.x - stone.face * ROLL.half * sizeOf(stone) },
  );
  for (const { foe } of hits) {
    struck.add(foe);
  }
  return hits.some(({ foe }) => foe.hp > 0 && !foe.fodder);
}

export function hurlSlab(slab: Slab, face: number): void {
  if (slab.gone) {
    return;
  }
  spendSlab(slab);
  const struck = new Set<Enemy>();
  const through = tech("br_es_tackle") > 0;
  const stone: Rolling = { x: slab.x, y: slab.y, face, gone: 0, grown: 0 };
  let age = 0;
  addObject({
    step(dt) {
      age += dt;
      const reach = ROLL.reach + BOULDER.reach * stone.grown;
      const travel = Math.min(ROLL.speed * dt, reach - stone.gone);
      stone.x += face * travel;
      stone.gone += travel;
      gather(stone);
      const blocked = crush(stone, struck) && !through;
      if (blocked || stone.gone >= reach) {
        stop(stone);
        return false;
      }
      return true;
    },
    views: () => [
      {
        sheet: sheetId(character, hero.form),
        frame: "slab",
        x: stone.x,
        y: stone.y - 14 * sizeOf(stone),
        face,
        angle: -age * SPIN * face,
        scaleX: SLAB_SCALE * sizeOf(stone),
        scaleY: SLAB_SCALE * sizeOf(stone),
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  });
  sfx.swingHeavy(0.7);
}
