import { doAt, formRamp, giveBurst, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveCue, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { flashLine, strikeDown } from "./cut";
import { thunderOnWounds } from "./thunder";

const FLASHES = { plain: 8, more: 12 } as const;
const FIRST_AT = 0.22;
const EVERY = 0.1;
const SIGHT = 200;
const POWER = 3.6;
const LAST_POWER = 2.4;
const KILL_BURST = 4;
const CHEST = 17;
const BESIDE = 16;

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;
const struckOf = new WeakMap<MoveRun, Map<Enemy, number>>();

function nextFoe(counts: Map<Enemy, number>): Enemy | null {
  const rest = game.enemies.filter(inSight);
  rest.sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  return rest[0] ?? null;
}

function open(): void {
  vfx({ kind: "hush", life: 1.4, amount: 0.7 });
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - CHEST, life: 0.3, color: formRamp()[1] });
  vfx({ kind: "punch", x: hero.x, y: hero.y - CHEST, zoom: 0.1, life: 0.4 });
  sfx.ultimate(4);
}

function close(): void {
  thunderOnWounds();
  for (const foe of game.enemies.filter(inSight)) {
    const [x, y] = enemyCenter(foe);
    strikeDown(x, y, 1.3);
    strikeFoe(foe, { power: LAST_POWER, breaks: 1, push: 90, weight: "crush" }, { kind: "burst", move: "raijin" });
  }
  vfx({ kind: "impactFrame", life: 0.07 });
  shake(0.38, 5);
  sfx.boom();
}

function flashOnce(run: MoveRun, i: number): void {
  const most = tech("sa_rn_secret") > 0 ? FLASHES.more : FLASHES.plain;
  if (i === most) {
    close();
  }
  if (i >= most) {
    return;
  }
  const counts = struckOf.get(run) ?? new Map<Enemy, number>();
  struckOf.set(run, counts);
  const foe = nextFoe(counts);
  if (!foe) {
    return;
  }
  counts.set(foe, (counts.get(foe) ?? 0) + 1);
  const [cx, cy] = enemyCenter(foe);
  const side = Math.sign(cx - hero.x) || hero.face;
  const from: [number, number] = [hero.x, hero.y - CHEST];
  const to = safeHeroDestination(cx + side * BESIDE, Math.max(hero.y, cy + CHEST));
  Object.assign(hero, { x: to.x, y: to.y, face: -side, vx: 0, vy: 0 });
  flashLine(from[0], from[1], to.x, to.y - CHEST);
  const hit = strikeFoe(foe, { power: POWER, breaks: 1, push: 30 }, { kind: "burst", move: "raijin" });
  if (hit?.killed && tech("sa_rn_secret") > 1) {
    giveBurst(KILL_BURST);
  }
}

export const raijinCues = (): readonly MoveCue[] => [
  doAt(0.02, open),
  ...Array.from({ length: FLASHES.more + 1 }, (_, i) => doAt(FIRST_AT + i * EVERY, (run) => flashOnce(run, i))),
];

export const RAIJIN_SECONDS = FIRST_AT + (FLASHES.more + 1) * EVERY + 0.2;
