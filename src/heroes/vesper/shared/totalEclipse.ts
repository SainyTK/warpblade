import { doAt, formRamp, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { mark } from "./marks";

const SIGHT = 200;
const CHEST = 18;
const FALL_AT = 0.46;
const CLOSE_AT = 1.04;
const CLOSE = { power: 3.6, breaks: 2, push: 150 } as const;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

function darken(): void {
  vfx({ kind: "hush", life: 1.3, amount: 0.85 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.5 });
  vfx({ kind: "book", book: "orb", x: hero.x, y: hero.y - 60, ramp: RAMPS.dusk, size: 90, life: 1.1 });
  sfx.ultimate(4);
}

function fall(): void {
  vfx({ kind: "ring", x: hero.x, y: hero.y - 60, ramp: RAMPS.dawn, radius: 60, life: 0.4, bend: 0.4 });
  for (const foe of game.enemies.filter(inSight)) {
    const [x, y] = enemyCenter(foe);
    vfx({ kind: "line", x, y: y - 70, toX: x, toY: y, width: 6, ramp: RAMPS.dawn, life: 0.18 });
    mark(foe, "both");
  }
  sfx.shatter(0.9);
}

function close(): void {
  const ramp = formRamp();
  for (const foe of game.enemies.filter(inSight)) {
    strikeFoe(foe, { ...CLOSE, weight: "crush" }, { kind: "burst", move: "burst" });
  }
  vfx({ kind: "impactFrame", life: 0.08 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: SIGHT * 0.85, life: 0.5, bend: 1 });
  vfx({ kind: "book", book: "cross", x: hero.x, y: hero.y - CHEST, ramp: RAMPS.dawn, size: 170, life: 0.34 });
  shake(0.36, 4.5);
  sfx.boom();
}

/** the light goes out, both marks fall on every foe in sight, and both blades close it */
export const totalEclipseCues = (): readonly MoveCue[] => [
  doAt(0.02, darken),
  doAt(FALL_AT, fall),
  doAt(CLOSE_AT, close),
];
