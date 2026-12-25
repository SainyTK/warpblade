import { doAt, formRamp, strikeAround, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { character, fxRng, game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue, MoveRun } from "../../../types/moves";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";
import { WORLD_TAG } from "../shared/blows";
import { leaveEcho } from "./echoes";

const DANCERS = { cuts: 16, first: 0.32, every: 0.065, sight: 190, power: 2.8, last: 1.42, lastPower: 4.4 } as const;
const FRAMES = ["spin1b", "turnB", "kickB", "flingB", "airB"] as const;
const CHEST = 17;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < DANCERS.sight;

const countsOf = new WeakMap<MoveRun, Map<Enemy, number>>();

function dance(run: MoveRun): void {
  const counts = countsOf.get(run) ?? new Map<Enemy, number>();
  countsOf.set(run, counts);
  const foe = game.enemies
    .filter(inSight)
    .sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
  if (!foe) {
    return;
  }
  counts.set(foe, (counts.get(foe) ?? 0) + 1);
  const [cx, cy] = enemyCenter(foe);
  const side = fxRng.chance(0.5) ? 1 : -1;
  const ramp = formRamp();
  vfx({
    kind: "ghost",
    life: 0.28,
    color: ramp[1],
    sprite: {
      sheet: sheetId(character, hero.form),
      frame: fxRng.pick(FRAMES),
      x: cx - side * 18,
      y: foe.y,
      face: side,
    },
  });
  vfx({
    kind: "arc",
    x: cx,
    y: cy,
    face: side,
    ramp,
    radius: 26,
    from: 200,
    to: -160,
    width: 9,
    squash: 0.45,
    life: 0.18,
  });
  strikeFoe(foe, { power: DANCERS.power, breaks: 1, tag: WORLD_TAG }, { kind: "burst", move: "burst" });
  sfx.swing(fxRng.range(1.1, 1.5));
}

function open(): void {
  vfx({ kind: "hush", life: 1.5, amount: 0.75 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.35, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.45 });
  sfx.ultimate(5);
}

function close(): void {
  const ramp = formRamp();
  for (const foe of game.enemies.filter(inSight)) {
    strikeFoe(
      foe,
      { power: DANCERS.lastPower, breaks: 2, push: 150, weight: "crush", tag: WORLD_TAG },
      { kind: "burst", move: "burst" },
    );
  }
  strikeAround(hero.x, hero.y - CHEST, 40, { power: 1, tag: WORLD_TAG }, { kind: "burst", move: "burst" });
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: 170, life: 0.5, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.08 });
  shake(0.4, 5);
  sfx.boom();
  for (const dx of [-70, -35, 35, 70]) {
    leaveEcho(hero.x + dx, hero.y, -Math.sign(dx), "mirage");
  }
}

export const dancersCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: DANCERS.cuts }, (_, i) => doAt(DANCERS.first + i * DANCERS.every, dance)),
  doAt(DANCERS.last, close),
];
