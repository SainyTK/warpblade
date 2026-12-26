import { GROUND } from "../../../../constants/stage";
import { fleck, glow, hairline, place, sparkle } from "../../../../engine/frame";
import { floorBlast } from "../../../../game/enemies/moveset";
import { game, hero } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import type { FloorBlast } from "../../../../types/foeMoves";
import { grain } from "../../../../utils/grain";
import { clamp } from "../../../../utils/math";
import { STAR } from "../../colors";

const PILLAR: FloorBlast = { half: 13, tall: 78, warn: 0.9, live: 0.14, hit: 14, ramp: STAR };
const SKY = { from: 74, spread: 26 } as const;
const LIFE = PILLAR.warn + 0.3;

interface Mark {
  x: number;
  y: number;
}

const lastMark = new WeakMap<Enemy, Mark>();

function drawLink(from: Mark | null, to: Mark, t: number): void {
  const k = clamp(t * 6) * clamp((LIFE - t) / 0.25);
  place();
  if (from) {
    hairline(
      from.x,
      from.y,
      from.x + (to.x - from.x) * clamp(t * 7),
      from.y + (to.y - from.y) * clamp(t * 7),
      STAR[3],
      k,
    );
  }
  for (let y = to.y + 6; y < GROUND; y += 6) {
    fleck(to.x, y + ((t * 50) % 6), STAR[3], 0.5 * k);
  }
  sparkle(to.x, to.y, 4, STAR[3], STAR[4], 0.6 * k);
  glow(to.x, to.y, 12, STAR[2], 0.4 * k);
}

export function openChart(e: Enemy): void {
  lastMark.delete(e);
}

export function markChart(e: Enemy): void {
  const from = lastMark.get(e) ?? null;
  const to: Mark = { x: hero.x, y: GROUND - SKY.from - grain(hero.x, 5) * SKY.spread };
  lastMark.set(e, to);
  floorBlast(e, to.x, PILLAR);
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < LIFE;
    },
    draw: () => drawLink(from, to, t),
  });
}
