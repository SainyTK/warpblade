import { doAt, formRamp } from "../../../combat";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { startBloom } from "./bloom";
import { plant } from "./roses";

const SIGHT = 220;
const ROSES = 3;
const CHEST = 18;
const QUICK_BEAT = 0.06;
const POWER = 1.5;

function open(): void {
  const ramp = formRamp();
  vfx({ kind: "hush", life: 1.2, amount: 0.7 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.4 });
  vfx({ kind: "book", book: "petals", x: hero.x, y: hero.y - CHEST - 20, ramp, size: 160, life: 0.6 });
  sfx.ultimate(4);
}

function sow(): void {
  for (const e of game.enemies) {
    if (e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT) {
      plant(e, ROSES);
    }
  }
}

function conduct(cap: number): void {
  startBloom({ power: POWER, every: QUICK_BEAT, cap });
  vfx({ kind: "impactFrame", life: 0.05 });
  shake(0.25, 3);
}

export function grandFinale(cap: number): MoveDef {
  return {
    name: "Grand Finale",
    button: "burst",
    time: 1.1,
    cancel: 1,
    gravity: 0,
    turns: false,
    always: true,
    safe: [0, 1.1],
    frames: [
      { at: 0, frame: "grandA", squash: [0.9, 1.1] },
      { at: 0.5, frame: "grandB", squash: [1.12, 0.92] },
      { at: 0.85, frame: "grandC", squash: [1.06, 0.95] },
    ],
    cues: [doAt(0.02, open), doAt(0.3, sow), doAt(0.52, () => conduct(cap))],
  };
}
