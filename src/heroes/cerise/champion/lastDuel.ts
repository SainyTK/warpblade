import { doAt, formRamp, own } from "../../../combat";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { pullRival } from "./challenge";
import { foeAhead, nameRival, rivalOf } from "./rival";

export interface LastDuelState {
  duelLeft: number;
}

export const freshLastDuel = (): LastDuelState => ({ duelLeft: 0 });

const SECONDS = 5;
const DAZE = 0.6;
const CHEST = 18;

export const lastDuelReady = (): boolean => rivalOf() !== null || foeAhead() !== null;

export const inLastDuel = (): boolean => own<LastDuelState>().duelLeft > 0 && rivalOf() !== null;

function begin(): void {
  const ahead = rivalOf() ?? foeAhead();
  if (!ahead) {
    return;
  }
  if (ahead !== rivalOf()) {
    nameRival(ahead);
  }
  for (const e of game.enemies) {
    if (e !== ahead && e.hp > 0) {
      e.frozen = Math.max(e.frozen, SECONDS);
    }
  }
  pullRival(ahead, DAZE);
  own<LastDuelState>().duelLeft = SECONDS;
  const ramp = formRamp();
  vfx({ kind: "hush", life: SECONDS, amount: 0.55 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 110, life: 0.45, bend: 1 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.4 });
  vfx({ kind: "impactFrame", life: 0.05 });
  shake(0.25, 3);
  sfx.ultimate(4);
}

export function tickLastDuel(dt: number): void {
  const state = own<LastDuelState>();
  state.duelLeft = rivalOf() ? Math.max(0, state.duelLeft - dt) : 0;
}

export const LAST_DUEL: MoveDef = {
  name: "Last Duel",
  button: "burst",
  time: 0.72,
  cancel: 0.6,
  gravity: 0,
  turns: false,
  always: true,
  safe: [0, 0.72],
  frames: [
    { at: 0, frame: "lastDuelA", squash: [0.92, 1.08] },
    { at: 0.3, frame: "lastDuelB", squash: [1.1, 0.92] },
  ],
  cues: [doAt(0.3, begin)],
};
