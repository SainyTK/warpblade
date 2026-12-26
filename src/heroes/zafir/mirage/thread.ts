import { ascended, own, strikeFoe } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PLAIN_TAG } from "../shared/blows";
import { mirages } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { chestOf, drawCut, type Spot } from "./look";

const THREAD = { every: 0.35, drawEvery: 0.06, power: 0.5, breaks: 0.15, push: 10, width: 1.5, steps: 24 } as const;

export interface ThreadState {
  cutIn: number;
  drawIn: number;
}

export const freshThread = (): ThreadState => ({ cutIn: 0, drawIn: 0 });

function touches(e: Enemy, [ax, ay]: Spot, [bx, by]: Spot): boolean {
  const [left, top, right, bottom] = enemyBox(e);
  return Array.from({ length: THREAD.steps + 1 }, (_, i) => i / THREAD.steps).some((k) => {
    const x = ax + (bx - ax) * k;
    const y = ay + (by - ay) * k;
    return x >= left && x <= right && y >= top && y <= bottom;
  });
}

function pairs(): (readonly [Spot, Spot])[] {
  const spots = mirages().map(chestOf);
  return spots.slice(1).map((spot, i) => [spots[i], spot] as const);
}

function cut(): void {
  const threads = pairs();
  for (const foe of game.enemies.filter((e) => e.hp > 0)) {
    if (threads.some(([a, b]) => touches(foe, a, b))) {
      strikeFoe(
        foe,
        {
          power: THREAD.power * momentumPower(),
          breaks: THREAD.breaks,
          push: THREAD.push,
          weight: "light",
          tag: PLAIN_TAG,
        },
        { kind: "core", move: "thread" },
      );
    }
  }
}

export function tickThread(dt: number): void {
  if (!ascended("za_mir_thread")) {
    return;
  }
  const state = own<ThreadState>();
  state.cutIn -= dt;
  state.drawIn -= dt;
  if (state.drawIn <= 0) {
    state.drawIn = THREAD.drawEvery;
    for (const [a, b] of pairs()) {
      drawCut(a, b, THREAD.width);
    }
  }
  if (state.cutIn <= 0) {
    state.cutIn = THREAD.every;
    cut();
  }
}
