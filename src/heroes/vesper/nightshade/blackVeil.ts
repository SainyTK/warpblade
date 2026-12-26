import { addObject, own, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { poison, poisoned } from "./poison";
import { SHADE_SMOKE } from "./smoke";
import { hide, type VeilState } from "./veil";

const SECONDS = 3.5;
const RADIUS = 52;
const BLIND = 0.3;
const PUFF_EVERY = 0.35;
const HIDE = 0.3;
const UP = 16;
const PER_FALL = 1;
const MOST_SECONDS = 6;

function choke(inside: readonly Enemy[]): void {
  if (tech("ve_ns_smoke") === 0) {
    return;
  }
  for (const foe of inside) {
    if (!poisoned(foe)) {
      poison(foe);
    }
  }
}

export function blackVeil(): void {
  const x = hero.x;
  const y = hero.y;
  let left = SECONDS;
  let puff = 0;
  let inside: Enemy[] = [];
  sfx.spell("venom");
  addObject({
    tag: "blackVeil",
    step(dt) {
      left -= dt;
      puff -= dt;
      if (puff <= 0) {
        puff = PUFF_EVERY;
        vfx({
          kind: "book",
          book: "smoke",
          x,
          y: y - UP,
          ramp: SHADE_SMOKE,
          size: RADIUS * 1.7,
          life: PUFF_EVERY * 2,
          alpha: 0.5,
          layer: "back",
        });
      }
      if (tech("ve_ns_smoke") > 1) {
        const fallen = inside.filter((foe) => foe.hp <= 0).length;
        left = Math.max(left, Math.min(MOST_SECONDS, left + PER_FALL * fallen));
      }
      inside = game.enemies.filter((foe) => foe.hp > 0 && Math.abs(foe.x - x) < RADIUS && Math.abs(foe.y - y) < RADIUS);
      for (const foe of inside) {
        foe.blind = Math.max(foe.blind, BLIND);
      }
      choke(inside);
      const heroInside = Math.abs(hero.x - x) < RADIUS && Math.abs(hero.y - y) < RADIUS;
      if (heroInside && own<VeilState>().exposed <= 0 && own<VeilState>().hidden < HIDE) {
        hide(HIDE);
      }
      return left > 0;
    },
  });
}
