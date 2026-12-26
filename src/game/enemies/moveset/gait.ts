import { GROUND } from "../../../constants/stage";
import type { Enemy } from "../../../types/enemy";
import type { FoeGait } from "../../../types/foeMoves";
import { approach, clamp } from "../../../utils/math";
import { game, hero } from "../../state";
import { foeSees } from "../awareness";
import { turnToHero } from "../facing";

const WALK_EASE = 170;
const BACK_SHARE = 0.6;
const FLOAT = { ease: 220, pull: 1.7, drop: 0.85, pace: 1.7, chest: 18 } as const;
const HOP = { gravity: 620, crouch: 0.16 } as const;

type March = Extract<FoeGait, { style: "march" }>;
type Hop = Extract<FoeGait, { style: "hop" }>;
type Float = Extract<FoeGait, { style: "float" }>;

function march(e: Enemy, g: March, dt: number): void {
  const gap = Math.abs(hero.x - e.x);
  const sees = foeSees(e);
  const close = sees && gap < (g.back ?? 0);
  const wants = !sees || gap > g.keep;
  const goal = e.halt > 0 ? 0 : wants ? e.face * g.speed : close ? -e.face * g.speed * BACK_SHARE : 0;
  e.vx = approach(e.vx, goal, WALK_EASE * dt);
}

function hop(e: Enemy, g: Hop, dt: number): void {
  if (e.y < GROUND || e.vy < 0) {
    e.vy += HOP.gravity * dt;
    e.y = Math.min(GROUND, e.y + e.vy * dt);
    if (e.y >= GROUND) {
      e.vy = 0;
    }
    return;
  }
  const beat = (game.t + e.seed) % g.every;
  const far = !foeSees(e) || Math.abs(hero.x - e.x) > g.keep;
  if (beat < dt && far && e.halt <= 0) {
    Object.assign(e, { vx: e.face * g.speed, vy: -g.rise });
    return;
  }
  e.vx = approach(e.vx, 0, WALK_EASE * 3 * dt);
}

function float(e: Enemy, g: Float, dt: number): void {
  const tx = hero.x - e.side * g.orbit;
  const ty = hero.y - FLOAT.chest - g.height + Math.sin(game.t * FLOAT.pace + e.seed) * g.bob;
  e.vx = approach(e.vx, clamp((tx - e.x) * FLOAT.pull, -g.speed, g.speed), FLOAT.ease * dt);
  e.vy = approach(e.vy, clamp((ty - e.y) * FLOAT.pull, -g.speed * FLOAT.drop, g.speed * FLOAT.drop), FLOAT.ease * dt);
}

export function roam(e: Enemy, g: FoeGait, dt: number): void {
  turnToHero(e, dt);
  if (g.style === "march") {
    march(e, g, dt);
  } else if (g.style === "hop") {
    hop(e, g, dt);
  } else if (g.style === "float") {
    float(e, g, dt);
  } else {
    e.vx = approach(e.vx, 0, WALK_EASE * 3 * dt);
  }
}

export const onFeet = (e: Enemy, g: FoeGait): boolean => g.style === "float" || e.y >= GROUND;
