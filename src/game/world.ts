import { HIT_STOP } from "../constants/hitFeel";
import { WORLD_COLORS } from "../constants/palette";
import { GROUND, RES } from "../constants/stage";
import type { Enemy } from "../types/enemy";
import { PK } from "../types/particle";
import type { Box } from "../types/world";
import { stagePlatforms, stageWalls } from "./adventure";
import { heroSlot } from "./coopHooks";
import { requestShake } from "./heavyShake";
import { fxRng, game, hero, particles } from "./state";

export const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** the top of the highest floor at x that is at or below y */
export function surfaceBelow(x: number, y: number): number {
  let best = GROUND;
  for (const p of stagePlatforms()) {
    if (x >= p.x0 && x <= p.x1 && p.y >= y - 2 && p.y < best) {
      best = p.y;
    }
  }
  for (const wall of stageWalls()) {
    if (x >= wall.x0 && x <= wall.x1 && wall.y >= y - 2 && wall.y < best) {
      best = wall.y;
    }
  }
  return best;
}
export const boxHit = (a: Box, b: Box): boolean => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
export const heroBox = (): Box => [hero.x - 5, hero.y - 32, hero.x + 5, hero.y];
export function spriteTouchesHero(centerX: number, centerY: number, pixelRows: readonly string[]): boolean {
  const halfW = pixelRows[0].length / RES / 2;
  const halfH = pixelRows.length / RES / 2;
  return boxHit([centerX - halfW, centerY - halfH, centerX + halfW, centerY + halfH], heroBox());
}
/** a box in front of the hero, in pixels from the feet as if facing right */
export function boxAhead(x0: number, y0: number, x1: number, y1: number): Box {
  return hero.face > 0
    ? [hero.x + x0, hero.y + y0, hero.x + x1, hero.y + y1]
    : [hero.x - x1, hero.y + y0, hero.x - x0, hero.y + y1];
}
/** the same box mirrored behind the hero */
export function boxBehind(x0: number, y0: number, x1: number, y1: number): Box {
  const [ax0, ay0, ax1, ay1] = boxAhead(x0, y0, x1, y1);
  return [2 * hero.x - ax1, ay0, 2 * hero.x - ax0, ay1];
}
export function shake(time: number, amp: number): void {
  if (REDUCED_MOTION) return;
  requestShake(time, amp);
}
/** the hero starts a new swing: foes it already struck can be struck again */
export function newSwing(): number {
  hero.swing = ++game.swing;
  return hero.swing;
}
/** the swing of the hero in play has already struck this foe; each hero of a co-op room keeps their own */
export const struckThisSwing = (e: Enemy): boolean => (e.swings[heroSlot()] ?? -1) === hero.swing;
/** the swing of the hero in play has struck this foe */
export function markStruck(e: Enemy): void {
  e.swings[heroSlot()] = hero.swing;
}
let stopped = 0;
let stoppedAt = 0;

export function fullStop(time: number): void {
  game.freeze = Math.max(game.freeze, time);
}
export function hitStop(time: number): void {
  stopped *= 0.5 ** (Math.abs(game.clock - stoppedAt) / HIT_STOP.halfLife);
  stoppedAt = game.clock;
  const given = Math.min(time, Math.max(HIT_STOP.least, HIT_STOP.budget - stopped));
  stopped += Math.max(0, given - Math.max(0, game.freeze));
  fullStop(given);
}
export function dust(x: number, y: number, n: number, dir = 0): void {
  const R = fxRng;
  for (let i = 0; i < n; i++)
    particles.spawn(
      PK.DUST,
      x + R.range(-3, 3),
      y - R.range(0, 2),
      (dir || R.range(-1, 1)) * R.range(10, 50),
      -R.range(4, 22),
      R.range(0.35, 0.7),
      {
        col: WORLD_COLORS.dust,
        size: R.range(1.6, 3.2),
      },
    );
}
