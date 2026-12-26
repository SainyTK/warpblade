import {
  addObject,
  ascended,
  formRamp,
  type HeroObject,
  objectsTagged,
  strike,
  strikeFoe,
  tech,
} from "../../../combat";
import { game } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Point } from "../../../types/world";
import { vfx } from "../../../vfx";
import { foesOnLine } from "../shared/sword";
import { leaveScar } from "./reaping";
import { drag, openVortex } from "./vortex";

const TAG = "rift";
const FUSE = 0.42;
const AGAIN = 0.3;
const HALF = 15;
const POWER = 1.7;
const PULL_REACH = 46;
const PULL_SPEED = 170;
const EMBER_EVERY = 0.07;
const SKATED_POWER = 2;

export interface Rift extends HeroObject {
  from: Point;
  to: Point;
  warped: boolean;
  collapse(): void;
}

export interface RiftOptions {
  fuse?: number;
  warped?: boolean;
}

export const openRifts = (): readonly Rift[] => objectsTagged(TAG) as readonly Rift[];

const middle = (r: Rift): Point => ({ x: (r.from.x + r.to.x) / 2, y: (r.from.y + r.to.y) / 2 });

function crossing(a: Rift, b: Rift): Point | null {
  const { x: x1, y: y1 } = a.from;
  const { x: x2, y: y2 } = a.to;
  const { x: x3, y: y3 } = b.from;
  const { x: x4, y: y4 } = b.to;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(d) < 1) {
    const { x: ax } = middle(a);
    const overlap = ax >= Math.min(x3, x4) && ax <= Math.max(x3, x4);
    return overlap ? middle(a) : null;
  }
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
  const u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) } : null;
}

function drawRift({ from, to }: Rift, width: number, life: number, layer?: "back"): void {
  vfx({ kind: "line", x: from.x, y: from.y, toX: to.x, toY: to.y, width, ramp: formRamp(), life, layer });
}

function burst(rift: Rift, power: number): void {
  const { from, to } = rift;
  drawRift(rift, HALF * 1.5, 0.24);
  for (const foe of foesOnLine(game.enemies, from.x, from.y, to.x, to.y, HALF)) {
    strikeFoe(foe, { power: POWER, breaks: 1, push: 50, around: true }, { kind: "core", move: "rift", power });
  }
  leaveScar(middle(rift));
  sfx.shatter(1.35);
}

export function openRift(from: Point, to: Point, { fuse = FUSE, warped = false }: RiftOptions = {}): void {
  const others = openRifts();
  let left = fuse;
  let ember = 0;
  let power = 1;
  let bursts = tech("k_rift_linger") > 1 ? 2 : 1;
  const rift: Rift = {
    tag: TAG,
    from,
    to,
    warped,
    collapse() {
      left = 0;
      power = SKATED_POWER;
    },
    step(dt) {
      left -= dt;
      ember -= dt;
      if (ember <= 0) {
        ember = EMBER_EVERY;
        drawRift(rift, 3, 0.12, "back");
      }
      if (tech("k_rift_linger") > 0) {
        const { x, y } = middle(rift);
        drag(x, y, PULL_REACH + Math.abs(to.x - from.x) / 2, PULL_SPEED, dt);
      }
      if (left > 0) {
        return true;
      }
      burst(rift, power);
      bursts--;
      power = 1;
      left = AGAIN;
      return bursts > 0;
    },
  };
  if (ascended("k_horizon")) {
    const at = others.map((other) => crossing(rift, other)).find((p) => p !== null);
    if (at) {
      openVortex(at);
    }
  }
  addObject(rift);
}

export function openShortRift(x: number, y: number, face: number, length: number, fuse?: number): void {
  openRift({ x, y }, { x: x + face * length, y }, { fuse });
}

export function riftBlast(x: number, y: number, radius: number, breaks: number): void {
  strike(
    [x - radius, y - radius, x + radius, y + radius],
    { power: 1.8, breaks, push: 140, around: true },
    {
      kind: "heavy",
      move: "plunge",
      fromX: x,
    },
  );
}
