import { GROUND } from "../../../constants/stage";
import { ellipseRing, glow, place, px } from "../../../engine/frame";
import { fellRisen } from "../../../game/adventure";
import { dealDamage } from "../../../game/damage";
import { stageStrike } from "../../../game/devices";
import { fxRng, particles } from "../../../game/state";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { WHITE } from "../../../utils/color";
import { ease, TAU } from "../../../utils/math";
import { GRAVE_RAMP } from "../colors";

const LIFE = 0.75;
const LANDS = 0.1;
const LAYS_DOWN = 150;
const STRIKES = 78;
const TALL = 90;
const BLOW = { power: 3, breaks: 2, push: 90 } as const;
const OVERKILL = 2;
const SOULS = 9;
const RINGS = 3;
const DOTS = 64;
const [, DEEP, GLOW, PALE] = GRAVE_RAMP;

function freeSoul(e: Enemy): void {
  for (let i = 0; i < SOULS; i++) {
    particles.spawn(
      PK.MOTE,
      e.x + fxRng.range(-8, 8),
      e.y - fxRng.range(4, 30),
      fxRng.range(-12, 12),
      -fxRng.range(40, 110),
      0.9,
      {
        col: PALE,
        size: 1.2,
      },
    );
  }
}

function layDown(e: Enemy, x: number): void {
  freeSoul(e);
  dealDamage(e, e.hp * OVERKILL, { source: "Stage", fromX: x, heavy: true });
}

function toll(x: number): void {
  fellRisen(x, LAYS_DOWN, (e) => layDown(e, x));
  stageStrike([x - STRIKES, GROUND - TALL, x + STRIKES, GROUND], BLOW, x);
}

export function createToll(x: number, y: number): Effect {
  let t = 0;
  return {
    update(dt) {
      const before = t;
      t += dt;
      if (before < LANDS && t >= LANDS) {
        toll(x);
      }
      return t < LIFE;
    },
    draw() {
      place();
      for (let i = 0; i < RINGS; i++) {
        const u = Math.min(1, Math.max(0, t / LIFE - i * 0.12) / (1 - i * 0.12));
        if (u <= 0) {
          continue;
        }
        const radius = LAYS_DOWN * ease.outExpo(u);
        const k = (1 - u) * (1 - i * 0.25);
        for (let d = 0; d < DOTS; d++) {
          const angle = (d / DOTS) * TAU + i;
          const dy = y + Math.sin(angle) * radius * 0.62;
          if (dy < GROUND) {
            px(x + Math.cos(angle) * radius, dy, d % 4 ? (i ? GLOW : PALE) : WHITE, k * 1.3);
          }
        }
        ellipseRing(x, GROUND, radius, radius * 0.07, i ? DEEP : PALE, k);
      }
      glow(x, y, 90, GLOW, 0.32 * (1 - t / LIFE));
    },
  };
}
