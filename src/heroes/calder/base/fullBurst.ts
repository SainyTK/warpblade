import { doAt, formRamp, strikeAround, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { CHEST, muzzleX } from "../shared/aim";
import { emptyRounds, loadRounds, roundCap } from "../shared/rounds";
import { muzzleAt } from "../shared/shot";
import { gunshot, loaded } from "../shared/sounds";

const SIGHT = 200;
const VOLLEY = 6;
const FIRST_AT = 0.3;
const EVERY = 0.06;
const AGAIN_AT = 0.86;
const RELOAD_AT = 0.72;
const LAST_AT = 1.32;
const SHOT = { power: 2.1, breaks: 0.5 } as const;
const LAST = { radius: 70, power: 4, breaks: 2, push: 200 } as const;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

const countsOf = new WeakMap<MoveRun, Map<Enemy, number>>();

function nextFoe(counts: Map<Enemy, number>): Enemy | null {
  const rest = game.enemies.filter(inSight);
  rest.sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  return rest[0] ?? null;
}

function shootOne(run: MoveRun): void {
  const counts = countsOf.get(run) ?? new Map<Enemy, number>();
  countsOf.set(run, counts);
  const foe = nextFoe(counts);
  const x = muzzleX(18);
  const y = hero.y - CHEST;
  gunshot(1.1);
  if (!foe) {
    muzzleAt(x, y, hero.face, 0, 26);
    return;
  }
  counts.set(foe, (counts.get(foe) ?? 0) + 1);
  const [cx, cy] = enemyCenter(foe);
  const dir = Math.sign(cx - hero.x) || hero.face;
  muzzleAt(hero.x + dir * 18, y, dir, 0, 26);
  vfx({ kind: "line", x: hero.x + dir * 18, y, toX: cx, toY: cy, width: 3, ramp: formRamp(), life: 0.1 });
  vfx({ kind: "book", book: "burst", x: cx, y: cy, ramp: formRamp(), size: 26, life: 0.12 });
  strikeFoe(foe, { power: SHOT.power, breaks: SHOT.breaks, push: 40 }, { kind: "burst", move: "burst" });
}

function open(): void {
  emptyRounds();
  vfx({ kind: "hush", life: 1.4, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.3, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.45 });
  sfx.ultimate(3);
}

function reloadAll(): void {
  loaded(true);
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: formRamp(), radius: 36, life: 0.2, bend: 0.4 });
}

function close(): void {
  const ramp = formRamp();
  const x = hero.x;
  const y = hero.y - CHEST;
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: LAST.radius * 2.2, life: 0.32 });
  vfx({ kind: "ring", x, y, ramp, radius: LAST.radius * 1.4, life: 0.45, bend: 1 });
  vfx({ kind: "impactFrame", life: 0.06 });
  strikeAround(
    x,
    y,
    LAST.radius,
    { power: LAST.power, breaks: LAST.breaks, push: LAST.push, weight: "crush" },
    { kind: "burst", move: "burst" },
  );
  shake(0.35, 4.5);
  sfx.boom();
  loadRounds(roundCap(), true);
}

export const fullBurstCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: VOLLEY }, (_, i) => doAt(FIRST_AT + i * EVERY, shootOne)),
  doAt(RELOAD_AT, reloadAll),
  ...Array.from({ length: VOLLEY }, (_, i) => doAt(AGAIN_AT + i * EVERY, shootOne)),
  doAt(LAST_AT, close),
];
