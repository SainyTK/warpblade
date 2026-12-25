import { addObject, formRamp, type HeroObject, own, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyBox, enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { boxHit, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";

const SPEED = 620;
const RANGE = 150;
const HAND = 18;
const REACH = 9;
const KEPT_SECONDS = 7;
const RETURN_SPEED = 780;
const STUCK_LEAN = 78;
const FLOOR_SINK = 4;
const THROW_POWER = 1.3;
const EDGE = 12;

export interface SwordState {
  /** swords out of the hand, in the order they were thrown */
  swords: ThrownSword[];
}

export interface ThrownSword extends HeroObject {
  x: number;
  y: number;
  foe: Enemy | null;
  flying: boolean;
  /** called back: it flies to the hand and is gone */
  recall(): void;
}

export const swordsOut = (): readonly ThrownSword[] => own<SwordState>().swords;

const bladeBox = (x: number, y: number): Box => [x - REACH, y - REACH, x + REACH, y + REACH];

function forget(sword: ThrownSword): void {
  const state = own<SwordState>();
  state.swords = state.swords.filter((s) => s !== sword);
}

export function takeBack(sword: ThrownSword): void {
  sword.recall();
}

const range = (): number => RANGE * (tech("k_throw") > 0 ? 1.5 : 1);
const pierces = (): boolean => tech("k_throw") > 1;

interface Flight {
  face: number;
  left: number;
  age: number;
  struck: Set<Enemy>;
  home: boolean;
}

function lodge(sword: ThrownSword, foe: Enemy | null): void {
  sword.flying = false;
  sword.foe = foe;
  if (!foe) {
    const floor = surfaceBelow(sword.x, sword.y);
    if (floor - sword.y < HAND + FLOOR_SINK) {
      sword.y = floor - FLOOR_SINK;
    }
  }
  sfx.block();
}

function flyOut(sword: ThrownSword, flight: Flight, dt: number): void {
  const step = Math.min(flight.left, SPEED * dt);
  sword.x += flight.face * step;
  flight.left -= step;
  const hits = strike(
    bladeBox(sword.x, sword.y),
    { power: THROW_POWER, breaks: 1, push: 60 },
    { kind: "core", move: "throw", but: flight.struck, fromX: sword.x - flight.face },
  );
  for (const { foe } of hits) {
    flight.struck.add(foe);
  }
  const solid = hits.find(({ foe }) => foe.hp > 0 && !foe.fodder);
  const { left, right } = stageBounds();
  const walled = sword.x <= left + EDGE || sword.x >= right - EDGE;
  if ((solid && !pierces()) || flight.left <= 0 || walled) {
    lodge(sword, solid?.foe ?? null);
  }
}

function flyHome(sword: ThrownSword, dt: number): boolean {
  const dx = hero.x - sword.x;
  const dy = hero.y - HAND - sword.y;
  const gap = Math.hypot(dx, dy);
  const step = RETURN_SPEED * dt;
  if (gap <= step + REACH) {
    forget(sword);
    return false;
  }
  sword.x += (dx / gap) * step;
  sword.y += (dy / gap) * step;
  return true;
}

function followFoe(sword: ThrownSword): void {
  if (!sword.foe) {
    return;
  }
  if (sword.foe.hp <= 0) {
    sword.foe = null;
    return;
  }
  const [cx, cy] = enemyCenter(sword.foe);
  sword.x = cx;
  sword.y = cy;
}

function swordView(sword: ThrownSword, flight: Flight): SpriteView {
  const spin = flight.home || sword.flying;
  return {
    sheet: hero.form === "base" ? "kael/base" : `kael/${hero.form}`,
    frame: "blade",
    x: sword.x,
    y: sword.y,
    face: flight.face,
    angle: spin ? -flight.age * 1500 : -STUCK_LEAN,
    layer: "front",
    rim: formRamp()[1],
  };
}

/** throw a sword along the floor's line; it lodges in the first solid foe, or stands where its flight ends */
export function throwSword(face: number, planted = false): ThrownSword {
  const flight: Flight = { face, left: planted ? 0 : range(), age: 0, struck: new Set(), home: false };
  const sword: ThrownSword = {
    x: hero.x + face * (planted ? 6 : 10),
    y: planted ? hero.y - FLOOR_SINK : hero.y - HAND,
    foe: null,
    flying: !planted,
    recall() {
      flight.home = true;
      sword.foe = null;
      sword.flying = false;
    },
    step(dt) {
      flight.age += dt;
      if (flight.home) {
        return flyHome(sword, dt);
      }
      if (sword.flying) {
        flyOut(sword, flight, dt);
      } else {
        followFoe(sword);
      }
      if (flight.age > KEPT_SECONDS) {
        sword.recall();
      }
      return true;
    },
    views: () => [swordView(sword, flight)],
  };
  const state = own<SwordState>();
  state.swords = [...state.swords, sword];
  if (!planted) {
    vfx({
      kind: "line",
      x: hero.x,
      y: hero.y - HAND,
      toX: hero.x + face * 34,
      toY: hero.y - HAND,
      width: 5,
      ramp: formRamp(),
      life: 0.12,
    });
  }
  return addObject(sword);
}

/** foes whose body lies on a line, with some width to it */
export function foesOnLine(
  foes: readonly Enemy[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  half: number,
): Enemy[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / half));
  return foes.filter((e) => {
    if (e.hp <= 0) {
      return false;
    }
    const body = enemyBox(e);
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      if (boxHit([x - half, y - half, x + half, y + half], body)) {
        return true;
      }
    }
    return false;
  });
}
