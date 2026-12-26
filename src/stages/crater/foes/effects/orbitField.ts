import { GROUND } from "../../../../constants/stage";
import { disc, ellipseRing, fleck, glow, place } from "../../../../engine/frame";
import type { EnemyKind } from "../../../../game/enemies/kinds/kind";
import { game } from "../../../../game/state";
import type { Enemy } from "../../../../types/enemy";
import { clamp, TAU } from "../../../../utils/math";
import { BRASS, COMET, STAR_ROCK } from "../../colors";

const FIELD = { reach: 58, flat: 9, share: 0.5, moons: 3, pace: 1.6, rise: 0.4 } as const;

const drawn = new WeakSet<Enemy>();
const holds = (e: Enemy): boolean => e.hp > 0 && e.duel.broken <= 0;

const sheltered = (e: Enemy): boolean =>
  e.rank === "minion" &&
  game.enemies.some((o) => o.type === "orbitsentinel" && holds(o) && Math.abs(o.x - e.x) < FIELD.reach);

export function withShelter(kind: EnemyKind): EnemyKind {
  const { takes } = kind;
  return {
    ...kind,
    takes: (e, dmg, loud) => (takes?.(e, dmg, loud) ?? dmg) * (loud && sheltered(e) ? FIELD.share : 1),
  };
}

function drawField(e: Enemy, k: number): void {
  place(e.x, GROUND);
  ellipseRing(0, 0, FIELD.reach * k, FIELD.flat * k, BRASS[2], 0.8);
  ellipseRing(0, 0, (FIELD.reach - 2) * k, (FIELD.flat - 0.6) * k, COMET[2], 0.45);
  for (let i = 0; i < FIELD.moons; i++) {
    const a = game.t * FIELD.pace + (i / FIELD.moons) * TAU;
    const x = Math.cos(a) * FIELD.reach * k;
    const y = Math.sin(a) * FIELD.flat * k - 2;
    disc(x, y, 2.4, STAR_ROCK[0], 1);
    disc(x, y, 1.8, STAR_ROCK[3], 1);
    fleck(x - 0.6, y - 0.6, STAR_ROCK[4]);
    glow(x, y, 6, COMET[2], 0.35);
  }
  glow(0, 0, FIELD.reach, COMET[1], 0.12 * k);
  place();
}

export function holdField(e: Enemy): void {
  if (drawn.has(e)) {
    return;
  }
  drawn.add(e);
  let k = 0;
  game.fx.push({
    update(dt) {
      k = clamp(k + (holds(e) ? dt : -dt) / FIELD.rise);
      return k > 0 || (e.hp > 0 && game.enemies.includes(e));
    },
    draw() {},
    drawBack: () => drawField(e, k),
  });
}
