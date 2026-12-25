import { doAt, formRamp, strike } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveCue } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { vfx } from "../../../vfx";
import { chestY, muzzleX } from "../shared/aim";
import { beamTrail } from "../shared/beamTrail";
import { muzzleAt } from "../shared/shot";
import { cannon } from "../shared/sounds";
import { applyShell, everyShell, shellRamp } from "./shells";

const HALF = 20;
const START = 0.5;
const EVERY = 0.1;
const PULSES = 7;
const LAST_AT = 1.24;
const PULSE = { power: 1.6, breaks: 0.6, push: 30 } as const;
const LAST = { power: 4, breaks: 3, push: 220 } as const;

function lineBox(): Box {
  const { left, right } = stageBounds();
  const x = muzzleX(20);
  const end = hero.face > 0 ? right : left;
  return [Math.min(x, end), chestY() - HALF, Math.max(x, end), chestY() + HALF];
}

function open(): void {
  vfx({ kind: "hush", life: 1.3, amount: 0.7 });
  vfx({ kind: "punch", x: hero.x, y: chestY(), zoom: 0.1, life: 0.5 });
  vfx({ kind: "ring", x: muzzleX(20), y: chestY(), ramp: formRamp(), radius: 60, life: 0.45, bend: 0.6 });
  sfx.ultimate(3);
}

function pulse(i: number): void {
  const shell = everyShell()[i % everyShell().length];
  const box = lineBox();
  const ramp = shellRamp(shell);
  const [from, to] = hero.face > 0 ? [box[0], box[2]] : [box[2], box[0]];
  beamTrail(from, chestY(), to, HALF * 2, ramp, EVERY);
  if (i === 0) {
    vfx({ kind: "speedLines", x: hero.x, y: chestY(), life: 0.3, color: formRamp()[1] });
    muzzleAt(muzzleX(20), chestY(), hero.face, 0, 60);
  }
  const hits = strike(box, PULSE, { kind: "burst", move: "burst" });
  applyShell(
    hits.map((h) => h.foe),
    1,
    [shell],
  );
  shake(0.08, 2);
  cannon();
}

function close(): void {
  const box = lineBox();
  vfx({ kind: "impactFrame", life: 0.06 });
  const [from, to] = hero.face > 0 ? [box[0], box[2]] : [box[2], box[0]];
  beamTrail(from, chestY(), to, HALF * 2.6, formRamp(), 0.24);
  const hits = strike(box, { ...LAST, weight: "crush" }, { kind: "burst", move: "burst" });
  applyShell(
    hits.map((h) => h.foe),
    3,
    everyShell(),
  );
  shake(0.35, 4.5);
  sfx.boom();
}

export const siegeLineCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: PULSES }, (_, i) => doAt(START + i * EVERY, () => pulse(i))),
  doAt(LAST_AT, close),
];
