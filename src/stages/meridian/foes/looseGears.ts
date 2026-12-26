import { GROUND } from "../../../constants/stage";
import { glow, place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { eachStanding, heroSlot } from "../../../game/coopHooks";
import { floorBlast } from "../../../game/enemies/moveset";
import { hurtHero } from "../../../game/hurtHero";
import { game, hero } from "../../../game/state";
import { boxHit, dust, heroBox } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FloorBlast } from "../../../types/foeMoves";
import { clamp } from "../../../utils/math";
import { BRASS, IRON } from "../inks";
import { drawGear, type GearLook } from "../machinery/gear";

const LOOK: GearLook = { ramp: BRASS, ink: 0x140a08, teeth: 9 };
const IRON_LOOK: GearLook = { ramp: IRON, ink: 0x050308, teeth: 8 };
const ROLLING = { radius: 10, speed: 138, reach: 300, hit: 15, fade: 0.12 } as const;
const FALLING = { radius: 9, from: -20, seconds: 0.95 } as const;
const LET_GO = { radius: 6, under: 12, speed: 40, gravity: 460, spin: 5, hit: 11 } as const;
const LANDING: FloorBlast = { half: 13, tall: 18, warn: FALLING.seconds, live: 0.12, hit: 16, ramp: BRASS };

export function rollGear(e: Enemy, ahead: number): void {
  const dir = e.face;
  const start = e.x + dir * ahead;
  const damage = ROLLING.hit * e.power;
  const met = new Set<number>();
  let gone = 0;
  sfx.boom();
  game.fx.push({
    update(dt) {
      gone += ROLLING.speed * dt;
      const x = start + dir * gone;
      eachStanding(() => {
        const half = ROLLING.radius * 0.8;
        const box = [x - half, GROUND - ROLLING.radius * 1.9, x + half, GROUND] as const;
        if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x - dir * half);
      });
      return gone < ROLLING.reach && clampStageX(x, 4) === x;
    },
    draw() {
      place();
      const x = start + dir * gone;
      const size = ROLLING.radius * clamp((ROLLING.reach - gone) / (ROLLING.speed * ROLLING.fade));
      drawGear(x, GROUND - size * 1.1, size, (gone / ROLLING.radius) * dir, LOOK);
      glow(x, GROUND - size, size * 2, BRASS[3], 0.3);
    },
  });
}

function dropGear(e: Enemy, at: number, delay: number): void {
  const x = clampStageX(at, 12);
  let t = -delay;
  floorBlast(e, x, { ...LANDING, delay });
  game.fx.push({
    update(dt) {
      t += dt;
      if (t >= FALLING.seconds) {
        dust(x, GROUND, 6);
      }
      return t < FALLING.seconds;
    },
    draw() {
      if (t < 0) {
        return;
      }
      place();
      const u = t / FALLING.seconds;
      const y = FALLING.from + (GROUND - FALLING.radius - FALLING.from) * u * u;
      drawGear(x, y, FALLING.radius, t * 6, LOOK);
    },
  });
}

export function rainGears(e: Enemy, spots: readonly number[], beat: number): void {
  spots.forEach((away, i) => {
    dropGear(e, hero.x + away, i * beat);
  });
}

export function letGoOfGear(e: Enemy): void {
  const { x } = e;
  const damage = LET_GO.hit * e.power;
  const half = LET_GO.radius * 0.8;
  const met = new Set<number>();
  let y = e.y + LET_GO.under;
  let vy: number = LET_GO.speed;
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      vy += LET_GO.gravity * dt;
      y += vy * dt;
      eachStanding(() => {
        const box = [x - half, y - half, x + half, y + half] as const;
        if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x);
      });
      if (y + LET_GO.radius < GROUND) {
        return met.size === 0;
      }
      dust(x, GROUND, 5);
      sfx.block();
      return false;
    },
    draw() {
      place();
      drawGear(x, y, LET_GO.radius, t * LET_GO.spin, IRON_LOOK);
      glow(x, y, LET_GO.radius * 2, BRASS[3], 0.25);
    },
  });
}
