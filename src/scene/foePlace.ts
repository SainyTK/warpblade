import { STAGGER } from "../constants/combat";
import { HIT_WEIGHTS } from "../constants/hitFeel";
import { game, hero } from "../game/state";
import type { Enemy } from "../types/enemy";
import { clamp } from "../utils/math";

export const HIT_FLASH = { rest: 0.3, life: 0.1 } as const;

export const foeWinding = (e: Enemy): boolean =>
  e.state === "wind" || e.state === "volley" || e.state === "charge" || (e.state === "leap" && e.vy === 0);

export const foeAway = (e: Enemy): number => Math.sign(e.x - hero.x) || 1;

export const foeBlow = (e: Enemy): number => clamp(e.flash / HIT_FLASH.life);

export function foeDrawX(e: Enemy): number {
  const tremble = foeWinding(e) ? (Math.floor(game.t * 30) % 2 ? 1 : -1) : 0;
  const recoil = foeAway(e) * STAGGER.kick * HIT_WEIGHTS[e.struck].recoil * foeBlow(e);
  return e.x + tremble + recoil;
}
