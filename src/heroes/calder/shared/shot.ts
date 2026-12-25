import { formRamp, type HeroObject, objectsTagged, strikeFoe } from "../../../combat";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { BlowKind, HitSpec, Landed } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";

export const SHOOTABLE = "calder-shootable";

export interface Shootable extends HeroObject {
  x: number;
  y: number;
  reach: number;
  cuts: boolean;
  shot(x: number, y: number): void;
}

export interface ShotSpec {
  x: number;
  y: number;
  dx: number;
  dy: number;
  reach: number;
  half: number;
  blow: Omit<HitSpec, "at" | "box">;
  kind: BlowKind;
  move: string;
  power?: number;
  pierce?: boolean;
  tracer?: number;
}

export interface ShotResult {
  hits: Landed[];
  endX: number;
  endY: number;
  caught: Shootable | null;
}

const MUZZLE = 22;
const TRACER_LIFE = 0.09;

function band(s: ShotSpec): Box {
  const x1 = s.x + s.dx * s.reach;
  const y1 = s.y + s.dy * s.reach;
  return [
    Math.min(s.x, x1) - Math.abs(s.dy) * s.half,
    Math.min(s.y, y1) - Math.abs(s.dx) * s.half,
    Math.max(s.x, x1) + Math.abs(s.dy) * s.half,
    Math.max(s.y, y1) + Math.abs(s.dx) * s.half,
  ];
}

function distanceTo(s: ShotSpec, [left, top, right, bottom]: Box): number {
  if (s.dx > 0) {
    return Math.max(0, left - s.x);
  }
  if (s.dx < 0) {
    return Math.max(0, s.x - right);
  }
  return s.dy > 0 ? Math.max(0, top - s.y) : Math.max(0, s.y - bottom);
}

function shootableOn(s: ShotSpec, before: number): Shootable | null {
  let best: Shootable | null = null;
  let bestAt = before;
  for (const object of objectsTagged(SHOOTABLE) as readonly Shootable[]) {
    const along = (object.x - s.x) * s.dx + (object.y - s.y) * s.dy;
    const across = Math.abs((object.x - s.x) * s.dy - (object.y - s.y) * s.dx);
    if (along >= 0 && along <= bestAt && across <= s.half + object.reach) {
      best = object;
      bestAt = along;
    }
  }
  return best;
}

function foesOn(s: ShotSpec): { foe: Enemy; at: number }[] {
  const box = band(s);
  return game.enemies
    .filter((e) => e.hp > 0 && boxHit(box, enemyBox(e)))
    .map((foe) => ({ foe, at: distanceTo(s, enemyBox(foe)) }))
    .sort((a, b) => a.at - b.at);
}

export function muzzleAt(x: number, y: number, dx: number, dy: number, size = MUZZLE): void {
  vfx({
    kind: "book",
    book: "muzzle",
    x,
    y,
    face: dx < 0 ? -1 : 1,
    angle: dy > 0 ? -90 : dy < 0 ? 90 : 0,
    ramp: formRamp(),
    size,
    life: 0.1,
  });
}

export function fireShot(s: ShotSpec): ShotResult {
  const struck = foesOn(s);
  const reached = s.pierce ? struck : struck.slice(0, 1);
  const far = s.pierce ? s.reach : (reached[0]?.at ?? s.reach);
  const caught = shootableOn(s, far);
  const hit = caught ? [] : reached;
  const end = caught ? Math.hypot(caught.x - s.x, caught.y - s.y) : s.pierce || !hit[0] ? s.reach : hit[0].at + 6;
  const endX = s.x + s.dx * end;
  const endY = s.y + s.dy * end;
  muzzleAt(s.x, s.y, s.dx, s.dy);
  vfx({
    kind: "line",
    x: s.x,
    y: s.y,
    toX: endX,
    toY: endY,
    width: s.tracer ?? 2.5,
    ramp: formRamp(),
    life: TRACER_LIFE,
  });
  if (caught) {
    caught.shot(endX, endY);
  }
  const hits = hit.flatMap(({ foe }) => {
    const landed = strikeFoe(foe, s.blow, { kind: s.kind, move: s.move, power: s.power, fromX: hero.x });
    return landed ? [landed] : [];
  });
  for (const { foe } of hit) {
    const [cx, cy] = enemyCenter(foe);
    vfx({
      kind: "sparks",
      x: cx,
      y: cy,
      ramp: formRamp(),
      count: 5,
      face: s.dx < 0 ? -1 : 1,
      angle: s.dy > 0 ? -90 : 0,
      spread: 50,
      speed: 140,
      life: 0.14,
      length: 3,
    });
  }
  return { hits, endX, endY, caught };
}

export function setOffIn(box: Box): void {
  for (const object of objectsTagged(SHOOTABLE) as readonly Shootable[]) {
    const r = object.reach;
    if (object.cuts && boxHit(box, [object.x - r, object.y - r, object.x + r, object.y + r])) {
      object.shot(object.x, object.y);
    }
  }
}
