import { heldDirection, start } from "../../../combat";
import { enemyCenter, enemyHalfWidth } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { MoveRun } from "../../../types/moves";
import { giveMomentum, MOMENTUM } from "./momentum";

const VAULT = { look: 84, beyond: 20, hop: 34, flight: 0.4, from: 0.05, height: 50 } as const;

export interface VaultFrom {
  x: number;
  y: number;
  face: number;
  over: Enemy | null;
}

function foeAheadOf(dir: number): Enemy | null {
  let best: Enemy | null = null;
  for (const e of game.enemies) {
    const ahead = (e.x - hero.x) * dir;
    const [, cy] = enemyCenter(e);
    if (e.hp <= 0 || ahead < 0 || ahead > VAULT.look || Math.abs(hero.y - cy) > VAULT.height) {
      continue;
    }
    if (!best || ahead < (best.x - hero.x) * dir) {
      best = e;
    }
  }
  return best;
}

export function startVault(): VaultFrom | null {
  const dir = heldDirection() || hero.face;
  const over = foeAheadOf(dir);
  const gap = over ? Math.abs(over.x - hero.x) + enemyHalfWidth(over) + VAULT.beyond : VAULT.hop;
  const from: VaultFrom = { x: hero.x, y: hero.y, face: dir, over };
  if (!start("vault", { face: dir, n: gap })) {
    return null;
  }
  giveMomentum(MOMENTUM.vault);
  return from;
}

export function carryVault(run: MoveRun | null): void {
  if (run?.id !== "vault" || run.t < VAULT.from || run.t > VAULT.from + VAULT.flight) {
    return;
  }
  hero.vx = (hero.face * run.n) / VAULT.flight;
}
