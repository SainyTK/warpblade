import { evade, own, strikeFoe, tech } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit } from "../../../game/world";
import type { Enemy } from "../../../types/enemy";
import type { MoveRun } from "../../../types/moves";
import { WORLD_TAG } from "./blows";
import { giveMomentum, momentum, nextMark, spendMomentum } from "./momentum";

const WHEEL = { cost: 22, chain: 0.6, power: 0.8 } as const;
const BODY: readonly [number, number, number, number] = [-10, -32, 10, 0];

export interface WheelState {
  chainLeft: number;
  rolled: Set<Enemy>;
}

export const freshWheel = (): WheelState => ({ chainLeft: 0, rolled: new Set() });

export function pressCartwheel(id = "evade"): boolean {
  const state = own<WheelState>();
  const paid = state.chainLeft > 0 && spendMomentum(WHEEL.cost);
  if (paid) {
    hero.evades++;
  }
  if (evade(id)) {
    state.rolled = new Set();
    return true;
  }
  if (paid) {
    hero.evades--;
    giveMomentum(WHEEL.cost);
  }
  return false;
}

function rollThrough(state: WheelState): void {
  const [x0, y0, x1, y1] = BODY;
  const box: [number, number, number, number] = [hero.x + x0, hero.y + y0, hero.x + x1, hero.y + y1];
  for (const e of game.enemies) {
    if (e.hp > 0 && !state.rolled.has(e) && boxHit(box, enemyBox(e))) {
      state.rolled.add(e);
      strikeFoe(e, { power: WHEEL.power, tag: WORLD_TAG, push: 40 }, { kind: "evade", move: "evade" });
    }
  }
}

export function tickWheel(dt: number): void {
  const state = own<WheelState>();
  state.chainLeft = Math.max(0, state.chainLeft - dt);
  if (hero.run?.id === "evade" && tech("za_wheel") > 1) {
    rollThrough(state);
  }
}

export function endWheel(run: MoveRun): void {
  if (run.id === "evade") {
    own<WheelState>().chainLeft = WHEEL.chain;
  }
}

export function perfectWheel(): void {
  if (tech("za_wheel") > 0) {
    giveMomentum(nextMark() - momentum());
  }
}
