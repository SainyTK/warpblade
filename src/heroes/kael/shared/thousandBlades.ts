import { doAt, formRamp, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { character, fxRng, game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue, MoveRun } from "../../../types/moves";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";

const CUTS = 14;
const FIRST_AT = 0.34;
const EVERY = 0.075;
const SIGHT = 190;
const CUT_POWER = 3.2;
const LAST_AT = 1.44;
const LAST_POWER = 4.5;
const CUT_FRAMES = ["cut1b", "cut2b", "cut3b", "cut4b", "air2b"] as const;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

/** the foe struck least so far, the nearest among equals: every foe is cut before one is cut again */
function nextFoe(counts: Map<Enemy, number>): Enemy | null {
  const rest = game.enemies.filter(inSight);
  rest.sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  return rest[0] ?? null;
}

const countsOf = new WeakMap<MoveRun, Map<Enemy, number>>();

function cutOne(run: MoveRun): void {
  const counts = countsOf.get(run) ?? new Map<Enemy, number>();
  countsOf.set(run, counts);
  const foe = nextFoe(counts);
  if (!foe) {
    return;
  }
  counts.set(foe, (counts.get(foe) ?? 0) + 1);
  const [cx, cy] = enemyCenter(foe);
  const side = fxRng.chance(0.5) ? 1 : -1;
  const slope = fxRng.range(-26, 26);
  const ramp = formRamp();
  vfx({
    kind: "line",
    x: cx - side * 44,
    y: cy - slope,
    toX: cx + side * 44,
    toY: cy + slope,
    width: 9,
    ramp,
    life: 0.2,
  });
  vfx({
    kind: "ghost",
    life: 0.24,
    color: ramp[1],
    sprite: {
      sheet: sheetId(character, hero.form),
      frame: fxRng.pick(CUT_FRAMES),
      x: cx - side * 16,
      y: cy + 17,
      face: side,
    },
  });
  strikeFoe(foe, { power: CUT_POWER, breaks: 1 }, { kind: "burst", move: "burst" });
  sfx.swing(fxRng.range(0.95, 1.3));
}

function open(): void {
  vfx({ kind: "hush", life: 1.5, amount: 0.75 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - 17, life: 0.35, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - 17, zoom: 0.12, life: 0.5 });
  sfx.ultimate(4);
}

function close(): void {
  const ramp = formRamp();
  for (const foe of game.enemies.filter(inSight)) {
    strikeFoe(foe, { power: LAST_POWER, breaks: 2, push: 160, weight: "crush" }, { kind: "burst", move: "burst" });
  }
  vfx({ kind: "book", book: "cross", x: hero.x, y: hero.y - 22, ramp, size: 190, life: 0.36 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 17, ramp, radius: 170, life: 0.5, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.08 });
  shake(0.4, 5);
  sfx.boom();
}

export const thousandBladesCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: CUTS }, (_, i) => doAt(FIRST_AT + i * EVERY, cutOne)),
  doAt(LAST_AT, close),
];
