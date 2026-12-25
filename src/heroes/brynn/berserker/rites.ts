import { doAt, formRamp, own, strikeFoe, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { roarAround } from "../shared/roar";
import { type BloodState, healShare } from "./blood";

const ROAR = { seconds: 5, long: 8, radius: 56, power: 0.6 } as const;
const RED = { seconds: 6, sight: 200, power: 6, heal: 0.1, at: 0.36 } as const;
const CHEST = 18;

export function bloodRoar(): void {
  own<BloodState>().roarFor = tech("br_bb_last") > 0 ? ROAR.long : ROAR.seconds;
  roarAround(ROAR.radius, ROAR.power);
  const ramp = formRamp();
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 30, life: 0.24, bend: 0.4 });
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y - CHEST,
    ramp,
    count: 14,
    angle: 90,
    spread: 160,
    speed: 170,
    gravity: 300,
    life: 0.4,
  });
}

/** Blood Roar's mark on her: a red wisp at her back while it lasts */
export function bloodTrail(): void {
  vfx({
    kind: "sparks",
    x: hero.x - hero.face * 6,
    y: hero.y - CHEST,
    ramp: formRamp(),
    count: 1,
    angle: 90,
    spread: 40,
    speed: 40,
    life: 0.3,
  });
}

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < RED.sight;

function howl(): void {
  vfx({ kind: "hush", life: 1, amount: 0.85 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.5 });
  sfx.ultimate(3);
}

function paint(): void {
  const ramp = formRamp();
  own<BloodState>().redFor = RED.seconds;
  healShare(RED.heal);
  vfx({ kind: "impactFrame", life: 0.07, color: ramp[2] });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: RED.sight, life: 0.5, bend: 1 });
  vfx({ kind: "book", book: "burstHeavy", x: hero.x, y: hero.y - CHEST, ramp, size: 150, life: 0.34 });
  for (const foe of game.enemies.filter(inSight)) {
    strikeFoe(foe, { power: RED.power, breaks: 2, push: 140, weight: "crush" }, { kind: "burst", move: "burst" });
  }
  shake(0.4, 5);
  sfx.boom();
}

/** Red World: she howls, the screen bleeds, everything in sight is cut, and for six seconds she cannot fall */
export const redWorld = (): readonly MoveCue[] => [doAt(0.02, howl), doAt(RED.at, paint)];
