import { game, hero } from "../game/state";
import { shake } from "../game/world";
import { sfx } from "../services/audio";
import type { MoveDef } from "../types/moves";
import { vfx } from "../vfx";
import { doAt, dustAt } from "./cues";
import { formRamp } from "./form";
import { strikeAround } from "./strike";

const CHEST = 17;
const BLAST = { radius: 130, power: 5 } as const;
const SLOW_SECONDS = 0.7;

function gather(): void {
  const ramp = formRamp();
  const x = hero.x;
  const y = hero.y - CHEST;
  vfx({ kind: "hush", life: 0.9, amount: 0.9 });
  vfx({ kind: "punch", x, y, zoom: 0.16, life: 0.9 });
  vfx({ kind: "speedLines", x, y, life: 0.5, color: ramp[1] });
  vfx({ kind: "book", book: "pillar", x, y: hero.y + 2, ramp, size: 110, life: 0.7, layer: "back" });
  game.slow = Math.max(game.slow, SLOW_SECONDS);
  sfx.ultimate(3);
}

function blast(): void {
  const ramp = formRamp();
  const x = hero.x;
  const y = hero.y - CHEST;
  strikeAround(
    x,
    y,
    BLAST.radius,
    { power: BLAST.power, breaks: 3, push: 260, launch: -180, weight: "heavy" },
    {
      kind: "burst",
      move: "classUp",
    },
  );
  vfx({ kind: "impactFrame", life: 0.08, color: ramp[1] });
  vfx({ kind: "ring", x, y, ramp, radius: BLAST.radius * 1.3, life: 0.6, bend: 1 });
  vfx({ kind: "book", book: "groundWave", x, y: hero.y - 6, ramp, size: BLAST.radius * 1.6, life: 0.4 });
  shake(0.45, 5);
  sfx.boom();
}

/** the moment a hero takes up a class or ascends: the world goes quiet, and then it does not */
export const CLASS_UP: MoveDef = {
  name: "Class up",
  button: "burst",
  time: 1,
  cancel: 0.8,
  gravity: 0.2,
  turns: false,
  always: true,
  safe: [0, 1.4],
  frames: [
    { at: 0, frame: "land", squash: [1.1, 0.9] },
    { at: 0.38, frame: "power", squash: [0.8, 1.24] },
  ],
  cues: [doAt(0.01, gather), doAt(0.4, blast), dustAt(0.4, 14)],
};
