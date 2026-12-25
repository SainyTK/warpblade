import { addObject, formRamp, objectsTagged, strikeFoe, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { character, game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";

const TAG = "shield";
const FLIGHT = { speed: 560, range: 170, hop: 125, bounces: 4, home: 680, longest: 2.6, reach: 9, edge: 8 } as const;
const BLOW = { power: 1.6, breaks: 1, push: 50 } as const;
const HAND = 20;
const SPIN = 1400;

interface Flight {
  id: string;
  x: number;
  y: number;
  face: number;
  left: number;
  age: number;
  bounces: number;
  target: Enemy | null;
  home: boolean;
  struck: Set<Enemy>;
}

export const shieldOut = (): boolean => objectsTagged(TAG).length > 0;

const bounces = (): number => FLIGHT.bounces + (tech("al_throw") > 0 ? 2 : 0);

function nextFoe(flight: Flight): Enemy | null {
  let best: Enemy | null = null;
  let bestGap: number = FLIGHT.hop;
  for (const e of game.enemies) {
    if (e.hp <= 0 || flight.struck.has(e)) {
      continue;
    }
    const [cx, cy] = enemyCenter(e);
    const gap = Math.hypot(cx - flight.x, cy - flight.y);
    if (gap < bestGap) {
      best = e;
      bestGap = gap;
    }
  }
  return best;
}

function strikeWith(flight: Flight, foe: Enemy): void {
  flight.struck.add(foe);
  flight.bounces++;
  strikeFoe(foe, BLOW, { kind: "skill", move: "shieldThrow", fromX: flight.x - flight.face });
  vfx({ kind: "book", book: "burst", x: flight.x, y: flight.y, ramp: formRamp(), size: 30, life: 0.14 });
  sfx.block();
  flight.target = flight.bounces < bounces() ? nextFoe(flight) : null;
  flight.home = flight.target === null;
}

function flyAt(flight: Flight, x: number, y: number, speed: number, dt: number): number {
  const dx = x - flight.x;
  const dy = y - flight.y;
  const gap = Math.hypot(dx, dy);
  const step = Math.min(gap, speed * dt);
  if (gap > 0) {
    flight.x += (dx / gap) * step;
    flight.y += (dy / gap) * step;
    flight.face = Math.sign(dx) || flight.face;
  }
  return gap - step;
}

function flyOut(flight: Flight, dt: number): void {
  const step = Math.min(flight.left, FLIGHT.speed * dt);
  flight.x += flight.face * step;
  flight.left -= step;
  const box: [number, number, number, number] = [
    flight.x - FLIGHT.reach,
    flight.y - FLIGHT.reach,
    flight.x + FLIGHT.reach,
    flight.y + FLIGHT.reach,
  ];
  const met = game.enemies.find((e) => e.hp > 0 && !flight.struck.has(e) && boxHit(box, enemyBox(e)));
  if (met) {
    strikeWith(flight, met);
    return;
  }
  const { left, right } = stageBounds();
  if (flight.left <= 0 || flight.x <= left + FLIGHT.edge || flight.x >= right - FLIGHT.edge) {
    flight.home = true;
  }
}

function step(flight: Flight, dt: number): boolean {
  flight.age += dt;
  vfx({ kind: "trail", id: flight.id, x: flight.x, y: flight.y, ramp: formRamp(), width: 7, life: 0.1 });
  if (flight.age > FLIGHT.longest) {
    flight.home = true;
  }
  if (flight.home) {
    const left = flyAt(flight, hero.x, hero.y - HAND, FLIGHT.home, dt);
    if (left > FLIGHT.reach) {
      return true;
    }
    vfx({ kind: "ring", x: hero.x, y: hero.y - HAND, ramp: formRamp(), radius: 16, life: 0.16, bend: 0.2 });
    sfx.block();
    return false;
  }
  const target = flight.target;
  if (!target) {
    flyOut(flight, dt);
    return true;
  }
  if (target.hp <= 0) {
    flight.target = nextFoe(flight);
    flight.home = flight.target === null;
    return true;
  }
  const [cx, cy] = enemyCenter(target);
  if (flyAt(flight, cx, cy, FLIGHT.speed, dt) <= FLIGHT.reach) {
    strikeWith(flight, target);
  }
  return true;
}

function view(flight: Flight): SpriteView {
  return {
    sheet: sheetId(character, hero.form),
    frame: "shield",
    x: flight.x,
    y: flight.y,
    face: flight.face,
    angle: -flight.age * SPIN,
    layer: "front",
    rim: formRamp()[1],
  };
}

/** the shield flies ahead, bounces from foe to foe and comes back; until it does there is no guard */
export function throwShield(face: number): void {
  const flight: Flight = {
    id: `shield-${game.clock}`,
    x: hero.x + face * 12,
    y: hero.y - HAND,
    face,
    left: FLIGHT.range,
    age: 0,
    bounces: 0,
    target: null,
    home: false,
    struck: new Set(),
  };
  addObject({ tag: TAG, step: (dt) => step(flight, dt), views: () => [view(flight)] });
  sfx.swingHeavy(1.2);
}
