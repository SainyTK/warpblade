import { addObject, formRamp, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "../shared/blows";

export const TORNADO = {
  radius: 24,
  seconds: 6,
  reach: 64,
  drag: 90,
  every: 0.3,
  power: 0.45,
  breaks: 0.15,
  most: 2,
  grow: 0.25,
  biggest: 2,
} as const;
export const GREAT = {
  radius: 44,
  seconds: 4,
  reach: 120,
  drag: 150,
  every: 0.25,
  power: 0.8,
  breaks: 0.5,
  endPower: 3.2,
  endBreaks: 2,
} as const;
export const STORM_HEIGHT = 26;
const TOSS = -170;
const BLIND = 0.3;
const HEART = { wide: 2, again: 0.18 } as const;
const BURST_REACH = 1.3;

export interface StormBody {
  x: number;
  y: number;
  size: number;
  great: boolean;
  follows: boolean;
}

export const stormRadius = (s: StormBody): number => (s.great ? GREAT.radius : TORNADO.radius * s.size);

export function drag(s: StormBody, dt: number): void {
  const reach = (s.great ? GREAT.reach : TORNADO.reach) * (tech("za_sand_funnel") > 0 ? 2 : 1);
  const speed = s.great ? GREAT.drag : TORNADO.drag;
  for (const e of game.enemies) {
    const [cx] = enemyCenter(e);
    if (e.hp <= 0 || e.rank === "boss" || Math.abs(cx - s.x) > reach) {
      continue;
    }
    const share = e.rank === "minion" ? 1 : 0.4;
    e.x += Math.sign(s.x - cx) * Math.min(Math.abs(s.x - cx), speed * share * dt);
  }
}

export function blind(s: StormBody): void {
  if (tech("za_sand_blind") < (s.great ? 1 : 2)) {
    return;
  }
  for (const e of game.enemies) {
    if (e.hp > 0 && e.rank !== "boss" && Math.abs(enemyCenter(e)[0] - s.x) <= stormRadius(s)) {
      e.blind = Math.max(e.blind, BLIND);
    }
  }
}

export function cut(s: StormBody): void {
  strikeAround(
    s.x,
    s.y - STORM_HEIGHT,
    stormRadius(s),
    {
      power: s.great ? GREAT.power : TORNADO.power,
      breaks: s.great ? GREAT.breaks : TORNADO.breaks,
      weight: "light",
      launch: tech("za_sand_funnel") > 1 ? TOSS : undefined,
      tag: WORLD_TAG,
    },
    { kind: "core", move: s.great ? "greatStorm" : "tornado" },
  );
}

export function puff(s: StormBody): void {
  const ramp = formRamp();
  const size = stormRadius(s) * 2.6;
  vfx({ kind: "book", book: "tornado", x: s.x, y: s.y - size * 0.4, ramp, size, life: 0.4, layer: "back" });
  if (s.great) {
    vfx({ kind: "ring", x: s.x, y: s.y - STORM_HEIGHT, ramp, radius: GREAT.radius, life: 0.3, bend: 0.4 });
  }
}

function burstOnce(x: number, y: number, wide: number): void {
  strikeAround(
    x,
    y,
    GREAT.radius * BURST_REACH * wide,
    { power: GREAT.endPower, breaks: GREAT.endBreaks, launch: -240, push: 120, tag: WORLD_TAG },
    { kind: "core", move: "greatStorm" },
  );
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: 120 * wide, life: 0.3 });
  vfx({ kind: "ring", x, y, ramp, radius: 70 * wide, life: 0.36, bend: 0.9 });
  shake(0.22, 3);
  sfx.boom();
}

export function burstGreat(s: StormBody): void {
  const { x } = s;
  const y = s.y - STORM_HEIGHT;
  const deep = s.follows && tech("za_sand_heart") > 1;
  burstOnce(x, y, deep ? HEART.wide : 1);
  if (!deep) {
    return;
  }
  let left: number = HEART.again;
  addObject({
    step(dt) {
      left -= dt;
      if (left <= 0) {
        burstOnce(x, y, HEART.wide);
      }
      return left > 0;
    },
  });
}
