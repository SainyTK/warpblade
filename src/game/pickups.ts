import { PAL } from "../constants/palette";
import { MOTE_DRAW_SHIFT, MOTE_PIXELS } from "../constants/pickupPixels";
import { sfx } from "../services/audio";
import { PK } from "../types/particle";
import { home } from "./coins";
import { coop } from "./coopHooks";
import { game, hero, particles, progress } from "./state";
import { spriteTouchesHero } from "./world";

const HOMING_DELAY = 0.3;
const MOTE_PULL = { pullStart: 60, pullAccel: 820, pullSpeed: 600, steer: 14 } as const;
const RESTORE = { energy: 5, hp: 8 } as const;
const HOMED_REACH = 8;

/** orbs burst out, slow down, then home in on Kael's chest */
export function updatePickups(dt: number): void {
  const room = coop();
  for (const o of game.pickups) {
    room?.nearest(o.x, o.y);
    o.t += dt;
    const dx = hero.x - o.x;
    const dy = hero.y - 18 - o.y;
    const d = Math.hypot(dx, dy) || 1;
    if (o.t < HOMING_DELAY) {
      o.vx -= o.vx * 3 * dt;
      o.vy -= o.vy * 3 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
    } else {
      home(o, dx, dy, d, dt, MOTE_PULL);
    }
    const touched = spriteTouchesHero(o.x + MOTE_DRAW_SHIFT, o.y + MOTE_DRAW_SHIFT, MOTE_PIXELS);
    if ((touched || d < HOMED_REACH) && hero.state !== "dead") {
      o.done = true;
      if (o.kind === "energy") hero.energy = Math.min(progress.stats.energy, hero.energy + RESTORE.energy);
      else hero.hp = Math.min(progress.stats.hp, hero.hp + RESTORE.hp);
      particles.spawn(PK.STAR, o.x, o.y, 0, -10, 0.3, {
        col: o.kind === "energy" ? PAL.crystal[4] : PAL.heal[3],
        size: 2.5,
      });
      sfx.pickup();
    }
  }
  game.pickups = game.pickups.filter((o) => !o.done);
}
