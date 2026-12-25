import { addObject, ascended, formRamp, type HeroObject, objectsTagged, strikeAround, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { approach } from "../../../utils/math";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "../shared/blows";

export const STORM_TAG = "zafir-storm";

const TORNADO = {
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
const GREAT = {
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
const STORM = { brake: 260, merge: 0.8, puffEvery: 0.18, height: 26, toss: -170, follow: 30, edge: 16 } as const;

export interface Storm extends HeroObject {
  x: number;
  y: number;
  vx: number;
  size: number;
  left: number;
  great: boolean;
  carried: boolean;
  gone: boolean;
  fedBy: object | null;
  end(): void;
}

export const storms = (): Storm[] => (objectsTagged(STORM_TAG) as Storm[]).filter((s) => !s.gone);

export const stormRadius = (s: Storm): number => (s.great ? GREAT.radius : TORNADO.radius * s.size);

const mostStorms = (): number => TORNADO.most + (ascended("za_haboob") ? 1 : 0);

export const insideStorm = (x: number): Storm | null =>
  storms().find((s) => Math.abs(s.x - x) <= stormRadius(s)) ?? null;

function drag(s: Storm, dt: number): void {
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

function cut(s: Storm): void {
  const toss = tech("za_sand_funnel") > 1 ? STORM.toss : undefined;
  strikeAround(
    s.x,
    s.y - STORM.height,
    stormRadius(s),
    {
      power: s.great ? GREAT.power : TORNADO.power,
      breaks: s.great ? GREAT.breaks : TORNADO.breaks,
      weight: "light",
      launch: toss,
      tag: WORLD_TAG,
    },
    { kind: "core", move: s.great ? "greatStorm" : "tornado" },
  );
}

function puff(s: Storm): void {
  const ramp = formRamp();
  const size = stormRadius(s) * 2.6;
  vfx({ kind: "book", book: "tornado", x: s.x, y: s.y - size * 0.4, ramp, size, life: 0.4, layer: "back" });
  if (s.great) {
    vfx({ kind: "ring", x: s.x, y: s.y - STORM.height, ramp, radius: GREAT.radius, life: 0.3, bend: 0.4 });
  }
}

function burstGreat(s: Storm): void {
  strikeAround(
    s.x,
    s.y - STORM.height,
    GREAT.radius * 1.3,
    { power: GREAT.endPower, breaks: GREAT.endBreaks, launch: -240, push: 120, tag: WORLD_TAG },
    { kind: "core", move: "greatStorm" },
  );
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x: s.x, y: s.y - STORM.height, ramp, size: 120, life: 0.3 });
  vfx({ kind: "ring", x: s.x, y: s.y - STORM.height, ramp, radius: 70, life: 0.36, bend: 0.9 });
  shake(0.22, 3);
  sfx.boom();
  if (tech("za_sand_glass") > 1) {
    raiseStorm(s.x - GREAT.radius, s.y);
    raiseStorm(s.x + GREAT.radius, s.y);
  }
}

function trim(): void {
  const small = storms().filter((s) => !s.great);
  for (const s of small.slice(0, Math.max(0, small.length - mostStorms()))) {
    s.end();
  }
}

function merge(a: Storm, b: Storm): void {
  const x = (a.x + b.x) / 2;
  a.end();
  b.end();
  const great = storms().find((s) => s.great);
  if (great) {
    great.left += GREAT.seconds / 2;
    return;
  }
  makeStorm(x, a.y, true);
  vfx({ kind: "punch", x, y: a.y - STORM.height, zoom: 0.05, life: 0.3 });
  sfx.thunder();
}

function meet(s: Storm): void {
  for (const other of storms()) {
    if (other === s || s.gone || other.gone || (s.great && other.great)) {
      continue;
    }
    if (Math.abs(other.x - s.x) < (stormRadius(s) + stormRadius(other)) * STORM.merge) {
      merge(s, other);
      return;
    }
  }
}

function makeStorm(x: number, y: number, great: boolean): Storm {
  const { left: wallLeft, right: wallRight } = stageBounds();
  let next = 0;
  let puffIn = 0;
  const storm: Storm = {
    tag: STORM_TAG,
    x,
    y,
    vx: 0,
    size: 1,
    left: great ? GREAT.seconds * (tech("za_sand_glass") > 0 ? 2 : 1) : TORNADO.seconds,
    great,
    carried: false,
    gone: false,
    fedBy: null,
    end() {
      storm.gone = true;
    },
    step(dt) {
      if (storm.gone) {
        return false;
      }
      storm.left -= dt;
      next -= dt;
      puffIn -= dt;
      if (storm.carried) {
        storm.x = hero.x;
      } else if (ascended("za_haboob") && storm.vx === 0) {
        storm.x = approach(storm.x, hero.x, STORM.follow * dt);
      }
      storm.x = Math.min(wallRight - STORM.edge, Math.max(wallLeft + STORM.edge, storm.x + storm.vx * dt));
      storm.vx = approach(storm.vx, 0, STORM.brake * dt);
      drag(storm, dt);
      if (next <= 0) {
        next = great ? GREAT.every : TORNADO.every;
        cut(storm);
      }
      if (puffIn <= 0) {
        puffIn = STORM.puffEvery;
        puff(storm);
      }
      meet(storm);
      if (storm.left > 0 || storm.gone) {
        return !storm.gone;
      }
      if (great) {
        burstGreat(storm);
      }
      storm.gone = true;
      return false;
    },
  };
  return addObject(storm);
}

export function raiseStorm(x: number, y: number, trimmed = true): Storm {
  const storm = makeStorm(x, y, false);
  if (trimmed) {
    trim();
  }
  sfx.swingHeavy(0.7);
  return storm;
}

export function growStorm(s: Storm, push: number): void {
  if (!s.great) {
    s.size = Math.min(TORNADO.biggest, s.size + TORNADO.grow);
  }
  s.left = Math.min(s.great ? s.left + 1 : TORNADO.seconds, s.left + 1.5);
  s.vx += push;
}

export function makeGreat(s: Storm): void {
  if (s.great || storms().some((other) => other.great)) {
    return;
  }
  s.end();
  makeStorm(s.x, s.y, true);
}
