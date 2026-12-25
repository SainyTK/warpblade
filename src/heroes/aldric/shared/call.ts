import { formRamp, own } from "../../../combat";
import { provoke } from "../../../game/adventure";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { isRiftGate } from "../../../utils/riftGate";
import { vfx } from "../../../vfx";

const EVERY = 1;
const SHIELD_AHEAD = 10;
const SHIELD_UP = 22;

export interface CallState {
  callIn: number;
}

export const freshCall = (): CallState => ({ callIn: 0 });

export interface Call {
  reach: number;
  /** calls from behind too */
  around: boolean;
}

/** while the shield is up, foes near turn on the hero: a glint runs from the shield to each */
export function tickCall(dt: number, calling: boolean, call: Call): void {
  const state = own<CallState>();
  state.callIn = Math.max(0, state.callIn - dt);
  if (!calling || state.callIn > 0) {
    return;
  }
  state.callIn = EVERY;
  const ramp = formRamp();
  const fromX = hero.x + hero.face * SHIELD_AHEAD;
  const fromY = hero.y - SHIELD_UP;
  for (const e of game.enemies) {
    const ahead = (e.x - hero.x) * hero.face;
    if (e.hp <= 0 || isRiftGate(e) || Math.abs(e.x - hero.x) > call.reach || (!call.around && ahead < 0)) {
      continue;
    }
    provoke(e);
    const [cx, cy] = enemyCenter(e);
    vfx({ kind: "line", x: fromX, y: fromY, toX: cx, toY: cy, width: 2, ramp, life: 0.16 });
  }
}
