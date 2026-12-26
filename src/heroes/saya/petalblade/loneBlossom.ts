import { own, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import type { Enemy } from "../../../types/enemy";
import { giveFocus } from "../shared/focus";
import { petalBurst } from "./cut";

const POWER = 0.6;

export interface LoneState {
  lonePaid: boolean;
}

export const freshLone = (): LoneState => ({ lonePaid: false });

export function beginSheathe(): void {
  own<LoneState>().lonePaid = false;
}

export function strikeAlone(foe: Enemy, wounds: number): void {
  if (wounds <= 0 || foe.hp <= 0 || tech("sa_pb_lone") === 0) {
    return;
  }
  const [x, y] = enemyCenter(foe);
  petalBurst(x, y, wounds);
  strikeFoe(foe, { power: POWER * wounds, breaks: 0, weight: "heavy" }, { kind: "heavy", move: "lone", fromX: x });
  const state = own<LoneState>();
  if (tech("sa_pb_lone") > 1 && !state.lonePaid) {
    state.lonePaid = true;
    giveFocus();
  }
}
