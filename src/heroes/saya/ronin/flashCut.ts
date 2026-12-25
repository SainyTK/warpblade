import { ghost, strikeFoe } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import type { Enemy } from "../../../types/enemy";
import type { BlowKind, Landed } from "../../../types/moves";
import { foesOnLine } from "../shared/line";
import { flashLine } from "./cut";

const CHEST = 17;
const HALF = 13;
const PAST = 18;
const SIGHT_UP = 70;

export interface FlashBlow {
  power: number;
  breaks: number;
  kind: BlowKind;
  move: string;
}

/** the nearest standing foe the way she looks or the way that is held, within reach */
export function foeAhead(dir: number, reach: number): Enemy | null {
  const chest = hero.y - CHEST;
  const ahead = game.enemies.filter((e) => {
    const [cx, cy] = enemyCenter(e);
    const dx = (cx - hero.x) * dir;
    return e.hp > 0 && dx > -4 && dx <= reach && Math.abs(cy - chest) < SIGHT_UP;
  });
  ahead.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  return ahead[0] ?? null;
}

/** she flashes to a point, and every foe on the way is cut */
export function flashTo(x: number, y: number, blow: FlashBlow): Landed[] {
  const from: [number, number] = [hero.x, hero.y];
  const to = safeHeroDestination(x, y);
  const dir = Math.sign(to.x - from[0]) || hero.face;
  const line = foesOnLine(from[0], from[1] - CHEST, to.x, to.y - CHEST, HALF);
  ghost(0.24);
  Object.assign(hero, { x: to.x, y: to.y, vx: 0, vy: 0, face: dir, ground: false });
  flashLine(from[0], from[1] - CHEST, to.x, to.y - CHEST);
  return line.flatMap((foe) => {
    const hit = strikeFoe(
      foe,
      { power: blow.power, breaks: blow.breaks, push: 40 },
      { kind: blow.kind, move: blow.move, fromX: from[0] },
    );
    return hit ? [hit] : [];
  });
}

/** flash through a foe to the far side of it */
export function flashThrough(foe: Enemy, blow: FlashBlow): Landed[] {
  const [cx, cy] = enemyCenter(foe);
  const dir = Math.sign(cx - hero.x) || hero.face;
  return flashTo(cx + dir * PAST, Math.max(hero.y, cy + CHEST), blow);
}
