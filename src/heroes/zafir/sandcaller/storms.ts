import { addObject, ascended, type HeroObject, objectsTagged, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { approach } from "../../../utils/math";
import { vfx } from "../../../vfx";
import {
  blind,
  burstGreat,
  cut,
  drag,
  GREAT,
  puff,
  STORM_HEIGHT,
  type StormBody,
  stormRadius,
  TORNADO,
} from "./stormWork";

export const STORM_TAG = "zafir-storm";

const STORM = { brake: 260, merge: 1.1, apart: 1.2, puffEvery: 0.18, follow: 30, edge: 16 } as const;
const HEART_PACE = 130;
const COMES_BACK = { below: 24, push: 280 } as const;

export interface Storm extends HeroObject, StormBody {
  vx: number;
  left: number;
  carried: boolean;
  gone: boolean;
  returns: boolean;
  fedBy: object | null;
  end(): void;
}

export const storms = (): Storm[] => (objectsTagged(STORM_TAG) as Storm[]).filter((s) => !s.gone);

const mostStorms = (): number => TORNADO.most + (ascended("za_haboob") ? 1 : 0);

export const insideStorm = (x: number): Storm | null =>
  storms().find((s) => Math.abs(s.x - x) <= stormRadius(s)) ?? null;

export const otherStorm = (from: Storm): Storm | null => storms().find((s) => s !== from) ?? null;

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
  const made = makeStorm(x, a.y, true);
  made.vx = (a.vx + b.vx) / 2;
  made.returns = a.returns || b.returns;
  vfx({ kind: "punch", x, y: a.y - STORM_HEIGHT, zoom: 0.05, life: 0.3 });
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

function crowded(s: Storm): boolean {
  const gap = Math.abs(s.x - hero.x);
  return storms().some(
    (o) =>
      o !== s && Math.abs(o.x - hero.x) < gap && Math.abs(o.x - s.x) < (stormRadius(s) + stormRadius(o)) * STORM.apart,
  );
}

function drift(s: Storm, dt: number): void {
  const { left, right } = stageBounds();
  if (s.carried) {
    s.x = hero.x;
  } else if (s.follows) {
    s.x = approach(s.x, hero.x, HEART_PACE * dt);
  } else if (ascended("za_haboob") && s.vx === 0 && !crowded(s)) {
    s.x = approach(s.x, hero.x, STORM.follow * dt);
  }
  s.x = Math.min(right - STORM.edge, Math.max(left + STORM.edge, s.x + s.vx * dt));
  s.vx = approach(s.vx, 0, STORM.brake * dt);
  if (s.returns && Math.abs(s.vx) < COMES_BACK.below) {
    s.returns = false;
    s.vx = Math.sign(hero.x - s.x) * COMES_BACK.push;
  }
}

function endGreat(s: Storm): void {
  burstGreat(s);
  if (tech("za_sand_glass") > 1) {
    raiseTornado(s.x - GREAT.radius, s.y);
    raiseTornado(s.x + GREAT.radius, s.y);
  }
}

function makeStorm(x: number, y: number, great: boolean): Storm {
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
    follows: great && tech("za_sand_heart") > 0 && Math.abs(hero.x - x) <= GREAT.radius,
    carried: false,
    gone: false,
    returns: false,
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
      drift(storm, dt);
      drag(storm, dt);
      blind(storm);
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
      storm.gone = true;
      if (great) {
        endGreat(storm);
      }
      return false;
    },
  };
  return addObject(storm);
}

export function raiseTornado(x: number, y: number, trimmed = true): Storm {
  const storm = makeStorm(x, y, false);
  if (trimmed) {
    trim();
  }
  sfx.swingHeavy(0.7);
  return storm;
}

function raiseKhamsin(x: number, y: number): void {
  for (const s of storms().filter((storm) => storm.great)) {
    s.left = 0;
  }
  makeStorm(x, y, true);
  sfx.thunder();
}

export function flingStorm(x: number, y: number): void {
  if (ascended("za_khamsin")) {
    raiseKhamsin(x, y);
    return;
  }
  raiseTornado(x, y);
}

export function burstStorm(s: Storm): void {
  if (s.great) {
    s.gone = true;
    endGreat(s);
    return;
  }
  s.end();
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
