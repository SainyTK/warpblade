import { addObject, ascended, formRamp, strike, tech } from "../../../combat";
import { character, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { Box } from "../../../types/world";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";
import { raiseSlab, SLAB_SCALE, type Slab, slabsIn } from "./slabs";

const ROCK = { reach: 90, height: 54, power: 2.2, breaks: 2, push: 170, launch: -170 } as const;
const ROLL = { speed: 380, reach: 160, half: 9, power: 2.6, breaks: 2, push: 200 } as const;
const CASCADE_DELAY = 0.08;
const SPIN = 900;

const rockReach = (): number => ROCK.reach * (tech("br_es_rock") > 0 ? 2 : 1);

const rockBreaks = (): number => ROCK.breaks + (tech("br_es_rock") > 1 ? 1 : 0);

function later(seconds: number, act: () => void): void {
  let left = seconds;
  addObject({
    step(dt) {
      left -= dt;
      if (left <= 0) {
        act();
      }
      return left > 0;
    },
  });
}

function shatter(x: number, y: number, face: number): void {
  const ramp = formRamp();
  const reach = rockReach();
  const box: Box = face > 0 ? [x, y - ROCK.height, x + reach, y] : [x - reach, y - ROCK.height, x, y];
  strike(
    box,
    { power: ROCK.power, breaks: rockBreaks(), push: ROCK.push, launch: ROCK.launch, around: true },
    { kind: "heavy", move: "rock", fromX: x },
  );
  vfx({ kind: "book", book: "shards", x: x + face * 26, y: y - 20, face, ramp, size: 64, life: 0.3, vx: face * 160 });
  vfx({
    kind: "sparks",
    x,
    y: y - 18,
    ramp,
    count: 14,
    angle: 30,
    face,
    spread: 60,
    speed: 260 * (reach / ROCK.reach),
    gravity: 520,
    life: 0.5,
    length: 3,
  });
  vfx({ kind: "ring", x, y: y - 18, ramp, radius: 34, life: 0.2, bend: 0.5 });
  shake(0.16, 2.4);
  sfx.shatter(0.8);
  if (ascended("br_es_avalanche")) {
    for (const next of slabsIn(box)) {
      later(CASCADE_DELAY, () => smashSlab(next, face));
    }
  }
}

/** a slab struck by a heavy blow breaks into rock that flies on and breaks what it hits */
export function smashSlab(slab: Slab, face: number): void {
  if (slab.gone) {
    return;
  }
  slab.gone = true;
  shatter(slab.x, slab.y, face);
}

/** a tackled slab is torn up and rolls along the floor through the crowd, then breaks where it stops */
export function hurlSlab(slab: Slab, face: number): void {
  if (slab.gone) {
    return;
  }
  slab.gone = true;
  const struck = new Set<Enemy>();
  const through = tech("br_es_tackle") > 0;
  const rolling = { x: slab.x, y: slab.y };
  let gone = 0;
  let age = 0;
  const stop = (): void => {
    shatter(rolling.x, rolling.y, face);
    if (tech("br_es_tackle") > 1) {
      raiseSlab(rolling.x, rolling.y);
    }
  };
  addObject({
    step(dt) {
      age += dt;
      const travel = Math.min(ROLL.speed * dt, ROLL.reach - gone);
      rolling.x += face * travel;
      gone += travel;
      const hits = strike(
        [rolling.x - ROLL.half, rolling.y - 30, rolling.x + ROLL.half, rolling.y],
        { power: ROLL.power, breaks: ROLL.breaks, push: ROLL.push, launch: -120 },
        { kind: "heavy", move: "roll", but: struck, fromX: rolling.x - face * ROLL.half },
      );
      for (const { foe } of hits) {
        struck.add(foe);
      }
      const blocked = !through && hits.some(({ foe }) => foe.hp > 0 && !foe.fodder);
      if (blocked || gone >= ROLL.reach) {
        stop();
        return false;
      }
      return true;
    },
    views: () => [
      {
        sheet: sheetId(character, hero.form),
        frame: "slab",
        x: rolling.x,
        y: rolling.y - 14,
        face,
        angle: -age * SPIN * face,
        scaleX: SLAB_SCALE,
        scaleY: SLAB_SCALE,
        layer: "front",
        rim: formRamp()[1],
      },
    ],
  });
  sfx.swingHeavy(0.7);
}
