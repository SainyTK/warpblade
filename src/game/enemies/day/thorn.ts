import { GROUND } from "../../../constants/stage";
import { fleck, glow, hairline, line, place, px } from "../../../engine/frame";
import { sfx } from "../../../services/audio";
import type { Effect } from "../../../types/effect";
import { PK } from "../../../types/particle";
import { clamp } from "../../../utils/math";
import { eachStanding, heroSlot } from "../../coopHooks";
import { hurtHero } from "../../hurtHero";
import { fxRng, particles } from "../../state";
import { boxHit, heroBox } from "../../world";
import { DAY_SPARKS, DAY_COLORS as DC } from "./colors";

const THORN = { flight: 0.5, stuck: 0.6, fade: 0.2, half: 5, length: 5, arc: 22, lift: 0.12 } as const;

export const thornLands = (delay: number): number => delay + THORN.flight;

interface Flight {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

function flightAt(x0: number, y0: number, x1: number, u: number): Flight {
  const y1 = GROUND - 1;
  const arc = THORN.arc + Math.abs(x1 - x0) * THORN.lift;
  const x = x0 + (x1 - x0) * u;
  const y = y0 + (y1 - y0) * u - arc * 4 * u * (1 - u);
  const dx = x1 - x0;
  const dy = y1 - y0 - arc * 4 * (1 - 2 * u);
  const len = Math.hypot(dx, dy) || 1;
  return { x, y, dx: dx / len, dy: dy / len };
}

function drawShaft(f: Flight, length: number, a: number): void {
  const bx = f.x - f.dx * length;
  const by = f.y - f.dy * length;
  line(bx, by, f.x - f.dx, f.y - f.dy, DC.thorn, a);
  hairline(bx + 0.5, by + 0.5, f.x - f.dx + 0.5, f.y - f.dy + 0.5, DC.thornShade, a);
  px(f.x, f.y, DC.thornTip, a);
}

function drawMark(x: number, k: number): void {
  const half = 2 + k * 3;
  hairline(x - half, GROUND + 0.5, x + half, GROUND + 0.5, DC.crack, 0.4 + 0.5 * k);
  fleck(x, GROUND, DC.crackHot, k);
}

export function createThorn(x0: number, y0: number, x1: number, delay: number, damage: number): Effect {
  let t = -delay;
  let landed = false;
  const struck = new Set<number>();
  const life = THORN.flight + THORN.stuck + THORN.fade;
  const land = (): void => {
    landed = true;
    eachStanding(() => {
      if (struck.has(heroSlot()) || !boxHit([x1 - THORN.half, GROUND - 10, x1 + THORN.half, GROUND], heroBox())) return;
      struck.add(heroSlot());
      hurtHero(damage, x1);
    });
    for (let i = 0; i < 3; i++)
      particles.spawn(PK.SHARD, x1, GROUND - 1, fxRng.range(-40, 40), -fxRng.range(30, 90), 0.4, {
        col: fxRng.pick(DAY_SPARKS.bark),
        size: fxRng.range(1, 1.8),
      });
    sfx.swing(0.25);
  };
  return {
    update(dt) {
      t += dt;
      if (!landed && t >= THORN.flight) land();
      return t < life;
    },
    draw() {
      if (t < 0) return;
      place();
      if (t < THORN.flight) {
        const u = t / THORN.flight;
        drawMark(x1, u);
        const trail = [flightAt(x0, y0, x1, Math.max(0, u - 0.08)), flightAt(x0, y0, x1, Math.max(0, u - 0.04))];
        fleck(trail[0].x, trail[0].y, DC.crackDeep, 0.8);
        px(trail[1].x, trail[1].y, DC.crack, 0.7);
        drawShaft(flightAt(x0, y0, x1, u), THORN.length, 1);
        return;
      }
      const fade = 1 - clamp((t - THORN.flight - THORN.stuck) / THORN.fade);
      const end = flightAt(x0, y0, x1, 1);
      drawShaft({ ...end, y: GROUND + 1 }, THORN.length - 1, fade);
      glow(x1, GROUND - 2, 6, DC.crack, 0.25 * fade);
    },
  };
}
