import { ascended, own, strike } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { hero } from "../../../game/state";
import { trail } from "../shared/swordDraw";
import { plantedSwords } from "../shared/swords";
import type { FlyingSword } from "../shared/swordTypes";

const EVERY = 0.3;
const HALF = 12;
const TALL = 26;
const LEAST_STEP = 0.2;
const MOST_STEP = 30;
const EDGE = 12;
const CUT = { power: 0.4, breaks: 0, push: 20, around: true, weight: "light" } as const;

export interface ArrayState {
  arrayX: number;
  arrayIn: number;
}

export const freshArray = (): ArrayState => ({ arrayX: 0, arrayIn: 0 });

function carry(sword: FlyingSword, by: number): void {
  const { left, right } = stageBounds();
  const from = sword.x;
  sword.x = Math.min(right - EDGE, Math.max(left + EDGE, sword.x + by));
  trail(sword, from, sword.y);
}

export function walkArray(dt: number): void {
  const state = own<ArrayState>();
  const by = hero.x - state.arrayX;
  state.arrayX = hero.x;
  state.arrayIn = Math.max(0, state.arrayIn - dt);
  if (!ascended("yu_array") || Math.abs(by) < LEAST_STEP || Math.abs(by) > MOST_STEP) {
    return;
  }
  const swords = plantedSwords().filter((sword) => !sword.foe);
  for (const sword of swords) {
    carry(sword, by);
  }
  if (state.arrayIn > 0) {
    return;
  }
  state.arrayIn = EVERY;
  for (const { x, y } of swords) {
    strike([x - HALF, y - TALL, x + HALF, y + HALF], CUT, {
      kind: "light",
      move: "array",
      fromX: x - Math.sign(by) * HALF,
    });
  }
}
