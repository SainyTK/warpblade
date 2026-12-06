import { place, sparkle } from "../../../../engine/frame";
import { dealDamage } from "../../../../game/damage";
import { createFloorRing } from "../../../../game/effects/floorRing";
import { addStacks, consumeStacks, stacksOf } from "../../../../game/enemies/skillStatus";
import { fxRng, game, hero, lights, particles, progress } from "../../../../game/state";
import { shake } from "../../../../game/world";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { WHITE } from "../../../../utils/color";
import { THORN_BURST, THORNS } from "../../constants/warden";
import { BLOOM_FLECKS, WARDEN_RAMP } from "../../look/warden/colors";
import { isWarden } from "./job";
import { thornsSnap } from "./sound";
import { drawThorn, thornSpots } from "./thornLook";

/**
 * `count` thorns lodge in a foe as the Rose Warden: at most `THORNS.most`, all of them falling away `THORNS.last`
 * seconds after the newest. The stack never ticks: its damage is the burst's
 */
export function lodgeThorns(e: Enemy | null, count: number): void {
  if (!e || e.hp <= 0 || !isWarden()) {
    return;
  }
  addStacks(e, THORNS.source, {
    stacks: count,
    max: THORNS.most,
    damage: 0,
    every: THORNS.last * 10,
    duration: THORNS.last,
  });
}

/** a white flash on the thorn's own pixel that is gone in a blink */
function flash(x: number, y: number): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return t < THORN_BURST.flash;
    },
    draw() {
      place();
      sparkle(x, y, 3 * (1 - t / THORN_BURST.flash) + 1, WHITE, WARDEN_RAMP[4], 0.6);
    },
  };
}

/** one thorn bursts: a flash, petals and splinters flying out and a crimson light that falls away */
function burst(x: number, y: number): void {
  game.fx.push(flash(x, y));
  const [least, most] = THORN_BURST.flecks;
  const n = fxRng.int(least, most);
  for (let i = 0; i < n; i++) {
    particles.spawn(PK.SHARD, x, y, fxRng.range(-90, 90), fxRng.range(-150, -30), fxRng.range(0.3, 0.6), {
      col: fxRng.pick(BLOOM_FLECKS),
      size: fxRng.range(1, 2),
    });
  }
  lights.add(x, y, THORN_BURST.light.radius, WARDEN_RAMP[3], 0.8, THORN_BURST.light.life);
}

/** a foe that held every thorn it could: a crimson ring on the floor under it and a short shake */
function fullBloom(e: Enemy): void {
  game.fx.push(createFloorRing(e.x, e.y, THORN_BURST.ring, WARDEN_RAMP, THORN_BURST.ringLife));
  shake(THORN_BURST.shake[0], THORN_BURST.shake[1]);
}

/**
 * Every living foe `near` accepts loses all its thorns, each bursting, and takes the burst's damage for them in one hit
 * of Cerise's attacks
 */
export function burstThorns(near: (e: Enemy) => boolean): void {
  if (!isWarden()) {
    return;
  }
  for (const e of [...game.enemies]) {
    const n = e.hp > 0 ? stacksOf(e, THORNS.source) : 0;
    if (!n || !near(e)) {
      continue;
    }
    for (const [x, y] of thornSpots(e, n)) {
      burst(x, y - 2);
    }
    if (n >= THORN_BURST.full) {
      fullBloom(e);
    }
    consumeStacks(e, THORNS.source);
    dealDamage(e, progress.stats.ad * THORN_BURST.power * n, { fromX: hero.x, source: "attacks" });
    thornsSnap();
  }
}

/** the thorns in every foe, leaning toward Cerise and blinking through their last second */
export function drawThorns(): void {
  place();
  for (const e of game.enemies) {
    if (e.hp <= 0) {
      continue;
    }
    const entry = e.stacks.find((s) => s.source === THORNS.source);
    if (!entry) {
      continue;
    }
    const blinking = entry.left < THORNS.blinkFrom;
    if (blinking && Math.floor(entry.left * THORNS.blinkRate * 2) % 2 === 1) {
      continue;
    }
    const side = Math.sign(hero.x - e.x) || 1;
    for (const [x, y] of thornSpots(e, entry.stacks)) {
      drawThorn(x, y, side);
    }
  }
}
