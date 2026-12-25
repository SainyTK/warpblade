import { ENEMIES } from "../constants/enemies";
import { cue } from "../game/cue";
import { enemyBox, enemyCenter } from "../game/enemies/enemy";
import { fxRng, hero } from "../game/state";
import { hitStop, shake } from "../game/world";
import { sfx } from "../services/audio";
import type { Enemy } from "../types/enemy";
import type { BlowWeight, Landed } from "../types/moves";
import { lerp } from "../utils/math";
import { RAMPS, vfx } from "../vfx";
import { form } from "./form";

const STOP: Readonly<Record<BlowWeight, number>> = { light: 0.035, heavy: 0.075, crush: 0.13 };
const SPARKS: Readonly<Record<BlowWeight, number>> = { light: 4, heavy: 9, crush: 16 };
const WEIGHT_STOP = { least: 0.8, most: 1.35 } as const;
const HERO_CHEST = 17;
const WORD_LIFT = 8;
const CRIT_SIZE = 1.35;

/** where a blow meets a foe: on its near side, at the height of the hero's hands */
function contactPoint(e: Enemy, fromX: number): [number, number] {
  const [cx, cy] = enemyCenter(e);
  const [left, top, right, bottom] = enemyBox(e);
  const side = Math.sign(cx - fromX) || hero.face;
  const x = side > 0 ? lerp(left, cx, 0.4) : lerp(right, cx, 0.4);
  const y = Math.min(bottom - 3, Math.max(top + 3, lerp(hero.y - HERO_CHEST, cy, 0.5)));
  return [x, y];
}

export function feelBlow(e: Enemy, weight: BlowWeight, crit: boolean, fromX: number): void {
  const [x, y] = contactPoint(e, fromX);
  const ramp = form().look.ramp;
  const away = Math.sign(e.x - fromX) || hero.face;
  const grown = crit ? CRIT_SIZE : 1;
  if (weight === "light") {
    vfx({ kind: "book", book: "burst", x, y, ramp, size: 17 * grown, life: 0.12, angle: fxRng.range(0, 360) });
  } else {
    vfx({
      kind: "book",
      book: "burstHeavy",
      x,
      y,
      ramp,
      size: (weight === "crush" ? 44 : 30) * grown,
      life: 0.18,
      angle: fxRng.range(0, 360),
    });
  }
  vfx({
    kind: "sparks",
    x,
    y,
    ramp,
    count: SPARKS[weight],
    face: away,
    angle: 20,
    spread: 60,
    speed: weight === "light" ? 170 : 260,
    gravity: 420,
    life: 0.24,
  });
}

/** the stop and the shake of a swing, once however many foes it struck */
export function feelContact(landed: readonly Landed[]): void {
  const heaviest = landed.reduce((most, hit) => Math.max(most, ENEMIES[hit.foe.type].weight), 0);
  const crushed = landed.some((hit) => hit.crushed);
  const quick = landed.every((hit) => hit.kind === "light" || hit.kind === "evade");
  const weight: BlowWeight = crushed ? "crush" : quick ? "light" : "heavy";
  hitStop(STOP[weight] * lerp(WEIGHT_STOP.least, WEIGHT_STOP.most, heaviest));
  if (weight === "heavy") {
    shake(0.12, 1.6);
  }
}

export function feelCrush(e: Enemy): void {
  const [cx, cy] = enemyCenter(e);
  cue(cx, enemyBox(e)[1] - WORD_LIFT, "crush");
  vfx({ kind: "ring", x: cx, y: cy, ramp: RAMPS.gold, radius: 38, life: 0.24, bend: 0.8 });
  vfx({ kind: "punch", x: cx, y: cy, zoom: 0.06, life: 0.28 });
  shake(0.22, 3);
  sfx.crush();
}
