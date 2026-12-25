import { doAt, formRamp, strikeFoe } from "../../../combat";
import { game, hero } from "../../../game/state";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue } from "../../../types/moves";
import { vfx } from "../../../vfx";

const SIGHT = 200;
const SPLIT_AT = 0.66;
const POWER = 10;
const SKY = 180;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

function gather(): void {
  vfx({ kind: "hush", life: 1.2, amount: 0.8 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - 30, zoom: 0.1, life: 0.6 });
  vfx({ kind: "sparks", x: hero.x, y: hero.y - 40, ramp: formRamp(), count: 18, speed: 160, spread: 360, life: 0.5 });
  sfx.ultimate(4);
}

function split(): void {
  const ramp = formRamp();
  vfx({ kind: "impactFrame", life: 0.08 });
  vfx({ kind: "line", x: hero.x, y: hero.y - SKY, toX: hero.x, toY: hero.y + 4, width: 18, ramp, life: 0.34 });
  vfx({ kind: "book", book: "groundWave", x: hero.x, y: hero.y, ramp, size: SIGHT * 2, life: 0.5 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 10, ramp, radius: SIGHT, life: 0.5, bend: 1 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - 20, life: 0.3, color: ramp[1] });
  for (const foe of game.enemies.filter(inSight)) {
    strikeFoe(
      foe,
      { power: POWER, breaks: 4, launch: -260, push: 120, weight: "crush" },
      { kind: "burst", move: "burst" },
    );
  }
  dust(hero.x, hero.y, 16);
  shake(0.45, 6);
  sfx.boom();
}

/** World Splitter: she leaps, hangs, and brings the sword down on everything on the screen */
export const worldSplitterCues = (after?: () => void): readonly MoveCue[] => [
  doAt(0.02, gather),
  doAt(SPLIT_AT, () => {
    split();
    after?.();
  }),
];

export const WORLD_SPLITTER_FRAMES = [
  { at: 0, frame: "burstA", squash: [0.9, 1.12] },
  { at: SPLIT_AT, frame: "burstB", squash: [1.3, 0.76] },
  { at: 1.04, frame: "burstC", squash: [0.96, 1.04] },
] as const;

export const WORLD_SPLITTER_MOTION = [
  { at: 0, until: 0.2, vy: -380, settle: true },
  { at: 0.52, until: SPLIT_AT, vy: 700 },
] as const;
