import {
  addObject,
  ascended,
  formRamp,
  type HeroObject,
  objectsTagged,
  strike,
  strikeAround,
  strikeFoe,
  tech,
} from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { foesOnLine } from "../shared/sword";

const TAG = "rift";
const FUSE = 0.42;
const AGAIN = 0.3;
const HALF = 15;
const POWER = 1.7;
const PULL_REACH = 46;
const PULL_SPEED = 170;
const EMBER_EVERY = 0.07;
const VORTEX = { radius: 58, seconds: 1.1, every: 0.18, power: 0.7, pull: 260, lastPower: 3 } as const;

type Point = readonly [x: number, y: number];

export interface Rift extends HeroObject {
  from: Point;
  to: Point;
}

const middle = (r: Rift): Point => [(r.from[0] + r.to[0]) / 2, (r.from[1] + r.to[1]) / 2];

function crossing(a: Rift, b: Rift): Point | null {
  const [x1, y1] = a.from;
  const [x2, y2] = a.to;
  const [x3, y3] = b.from;
  const [x4, y4] = b.to;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(d) < 1) {
    const [ax] = middle(a);
    const overlap = ax >= Math.min(x3, x4) && ax <= Math.max(x3, x4);
    return overlap ? middle(a) : null;
  }
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
  const u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [x1 + t * (x2 - x1), y1 + t * (y2 - y1)] : null;
}

function drag(x: number, y: number, reach: number, speed: number, dt: number): void {
  for (const e of game.enemies) {
    const [cx, cy] = enemyCenter(e);
    if (e.rank !== "minion" || Math.abs(cx - x) > reach || Math.abs(cy - y) > reach) {
      continue;
    }
    e.x += Math.sign(x - cx) * Math.min(Math.abs(x - cx), speed * dt);
  }
}

/** where two rifts cross: it drags the crowd in, and bursts */
function openVortex([x, y]: Point): void {
  const ramp = formRamp();
  let left: number = VORTEX.seconds;
  let next = 0;
  vfx({ kind: "book", book: "tornado", x, y, ramp, size: VORTEX.radius * 1.9, life: VORTEX.seconds });
  vfx({ kind: "ring", x, y, ramp, radius: VORTEX.radius, life: VORTEX.seconds, bend: 1 });
  addObject({
    step(dt) {
      left -= dt;
      next -= dt;
      drag(x, y, VORTEX.radius * 1.5, VORTEX.pull, dt);
      if (next <= 0) {
        next = VORTEX.every;
        strikeAround(
          x,
          y,
          VORTEX.radius,
          { power: VORTEX.power, breaks: 0.5, weight: "light" },
          { kind: "core", move: "vortex" },
        );
      }
      if (left > 0) {
        return true;
      }
      strikeAround(
        x,
        y,
        VORTEX.radius,
        { power: VORTEX.lastPower, breaks: 2, launch: -240 },
        { kind: "core", move: "vortex" },
      );
      vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: VORTEX.radius * 2.2, life: 0.26 });
      shake(0.25, 3);
      sfx.boom();
      return false;
    },
  });
}

function burst(rift: Rift): void {
  const ramp = formRamp();
  const [x0, y0] = rift.from;
  const [x1, y1] = rift.to;
  vfx({ kind: "line", x: x0, y: y0, toX: x1, toY: y1, width: HALF * 1.5, ramp, life: 0.24 });
  for (const foe of foesOnLine(game.enemies, x0, y0, x1, y1, HALF)) {
    strikeFoe(foe, { power: POWER, breaks: 1, push: 50, around: true }, { kind: "core", move: "rift" });
  }
  sfx.shatter(1.35);
}

/** a cut in the world that bursts a moment after a warp opened it */
export function openRift(from: Point, to: Point, fuse = FUSE): void {
  const ramp = formRamp();
  const others = objectsTagged(TAG) as readonly Rift[];
  let left = fuse;
  let ember = 0;
  let bursts = tech("k_rift_linger") > 1 ? 2 : 1;
  const rift: Rift = {
    tag: TAG,
    from,
    to,
    step(dt) {
      left -= dt;
      ember -= dt;
      if (ember <= 0) {
        ember = EMBER_EVERY;
        vfx({
          kind: "line",
          x: from[0],
          y: from[1],
          toX: to[0],
          toY: to[1],
          width: 3,
          ramp,
          life: 0.12,
          layer: "back",
        });
      }
      if (tech("k_rift_linger") > 0) {
        const [mx, my] = middle(rift);
        drag(mx, my, PULL_REACH + Math.abs(to[0] - from[0]) / 2, PULL_SPEED, dt);
      }
      if (left > 0) {
        return true;
      }
      burst(rift);
      bursts--;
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

/** a short rift straight ahead of a point */
export function openShortRift(x: number, y: number, face: number, length: number, fuse?: number): void {
  openRift([x, y], [x + face * length, y], fuse);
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
