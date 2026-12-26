import { stageStrike } from "../../../game/devices";
import { enemyCenter } from "../../../game/enemies/enemy";
import { fxRng, game, lights, particles } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Ramp } from "../../../types/color";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import type { Point } from "../../../types/world";
import { TAU } from "../../../utils/math";
import { createBloom } from "./bloom";
import { drawRocket } from "./drawRocket";
import { ROCKET_RAMPS, TUBE_MOUTH, TUBE_X } from "./tubes";

const FLIGHT = { seconds: 0.5, stagger: 0.12, arc: 46, sees: 290, wrongWay: 150 } as const;
const BURST = { half: 25, power: 1.1, breaks: 1, push: 130, launch: 110, sparks: 16 } as const;
const NO_CROWD = { ahead: 90, apart: 34, up: 26 } as const;

function crowdFor(from: Point, face: number): Enemy[] {
  const cost = (e: Enemy): number => Math.abs(e.x - from.x) + ((e.x - from.x) * face < 0 ? FLIGHT.wrongWay : 0);
  return game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - from.x) < FLIGHT.sees).sort((a, b) => cost(a) - cost(b));
}

function burst(x: number, y: number, paint: Ramp): void {
  stageStrike([x - BURST.half, y - BURST.half, x + BURST.half, y + BURST.half], BURST);
  for (let i = 0; i < BURST.sparks; i++) {
    const angle = (i / BURST.sparks) * TAU;
    const speed = fxRng.range(90, 170);
    particles.spawn(PK.SPARK, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, fxRng.range(0.35, 0.6), {
      sparks: [paint[3], paint[2], paint[1]],
    });
  }
  game.fx.push(createBloom(x, y, paint));
  lights.add(x, y, 60, paint[2], 0.8, 0.35);
  shake(0.15, 2);
  sfx.boom();
}

function createRocket(from: Point, aim: () => Point, delay: number, paint: Ramp): Effect {
  let t = -delay;
  let end = aim();
  let launched = false;
  const spotAt = (u: number): Point => ({
    x: from.x + (end.x - from.x) * u,
    y: from.y + (end.y - from.y) * u - FLIGHT.arc * 4 * u * (1 - u),
  });
  return {
    update(dt) {
      t += dt;
      if (t < 0) {
        return true;
      }
      if (!launched) {
        launched = true;
        sfx.swing(1.3);
      }
      end = aim();
      const u = Math.min(1, t / FLIGHT.seconds);
      const { x, y } = spotAt(u);
      if (u < 1) {
        particles.spawn(PK.SPARK, x, y, fxRng.range(-20, 20), fxRng.range(0, 50), 0.28, {
          sparks: [paint[3], paint[2], paint[1]],
        });
        return true;
      }
      burst(x, y, paint);
      return false;
    },
    draw() {
      if (t >= 0) {
        const u = t / FLIGHT.seconds;
        drawRocket(spotAt(u), spotAt(u + 0.04), paint);
      }
    },
  };
}

function follow(target: Enemy): () => Point {
  let last: Point = { x: target.x, y: target.y };
  return () => {
    if (target.hp > 0) {
      const [x, y] = enemyCenter(target);
      last = { x, y };
    }
    return last;
  };
}

export function fireRockets(rack: Point, face: number): void {
  const crowd = crowdFor(rack, face);
  TUBE_X.forEach((tube, i) => {
    const target = crowd.length ? crowd[i % crowd.length] : null;
    const open: Point = { x: rack.x + face * (NO_CROWD.ahead + i * NO_CROWD.apart), y: rack.y - NO_CROWD.up };
    const mouth: Point = { x: rack.x + tube, y: rack.y - TUBE_MOUTH };
    game.fx.push(createRocket(mouth, target ? follow(target) : () => open, i * FLIGHT.stagger, ROCKET_RAMPS[i]));
  });
}
