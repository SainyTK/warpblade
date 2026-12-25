import { doAt, formRamp, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveDef, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { tempoOf } from "../shared/tempo";

const FIRST = 0.12;
const EVERY = 0.03;
const LEAST = 3;
const MOST = 3 + 5 + 2;
const NEAR = 14;
const FAR = 78;
const CHEST = 18;
const PAD = 6;
const FAN = { low: -12, high: 64 } as const;
const POWER = 0.75;
const BREAKS = 0.25;

export const flourishCount = (): number => LEAST + tempoOf() + (tech("ce_flourish") > 0 ? 2 : 0);

function thrustAt(run: MoveRun, i: number): void {
  if (i >= run.n) {
    return;
  }
  const share = run.n > 1 ? i / (run.n - 1) : 0.5;
  const turn = ((FAN.low + (FAN.high - FAN.low) * share) * Math.PI) / 180;
  const cx = hero.x + hero.face * 4;
  const cy = hero.y - CHEST;
  const reach = FAR * (tech("ce_flourish") > 1 ? 1.4 : 1);
  const ax = cx + hero.face * Math.cos(turn) * NEAR;
  const ay = cy - Math.sin(turn) * NEAR;
  const bx = cx + hero.face * Math.cos(turn) * reach;
  const by = cy - Math.sin(turn) * reach;
  const ramp = formRamp();
  vfx({ kind: "line", x: ax, y: ay, toX: bx, toY: by, width: 8, ramp, life: 0.16 });
  vfx({ kind: "book", book: "petals", x: bx, y: by, ramp, size: 16, life: 0.2 });
  strike(
    [Math.min(ax, bx) - PAD, Math.min(ay, by) - PAD, Math.max(ax, bx) + PAD, Math.max(ay, by) + PAD],
    { power: POWER, breaks: BREAKS, push: 30, weight: "light" },
    { kind: "skill", move: "flourish" },
  );
  sfx.swing(1.1 + share * 0.4);
}

export const FLOURISH: MoveDef = {
  name: "Rose Flourish",
  button: "skill",
  energy: 40,
  time: FIRST + MOST * EVERY + 0.16,
  cancel: FIRST + MOST * EVERY + 0.04,
  gravity: 0.2,
  always: true,
  frames: [
    { at: 0, frame: "flourishA", squash: [0.92, 1.08] },
    { at: FIRST - 0.02, frame: "flourishB", squash: [1.16, 0.9] },
  ],
  cues: Array.from({ length: MOST }, (_, i) => doAt(FIRST + i * EVERY, (run) => thrustAt(run, i))),
};
