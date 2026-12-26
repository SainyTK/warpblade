import { formRamp, heldDirection, own, start, strikeFoe, tech } from "../../../combat";
import { enemyBox, enemyCenter, enemyHalfWidth } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "./blows";
import { fillToNextMark, giveMomentum, MOMENTUM } from "./momentum";

const VAULT = { look: 84, beyond: 12, hop: 34, airtime: 0.53, from: 0.05, height: 50 } as const;

const SPRING = { power: 1.5, breaks: 1, push: 40, tag: PLAIN_TAG } as const;
const OVERHEAD = 12;

export interface VaultState {
  vaulted: Enemy | null;
}

export const freshVault = (): VaultState => ({ vaulted: null });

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
  own<VaultState>().vaulted = over;
  if (over?.duel.tell && tech("za_spring") > 1) {
    fillToNextMark();
  }
  return from;
}

function springOff(): void {
  const state = own<VaultState>();
  const foe = state.vaulted;
  if (!foe || tech("za_spring") === 0 || Math.abs(foe.x - hero.x) > OVERHEAD) {
    return;
  }
  state.vaulted = null;
  vfx({ kind: "book", book: "burst", x: foe.x, y: enemyBox(foe)[1], ramp: formRamp(), size: 30, life: 0.16 });
  strikeFoe(foe, SPRING, { kind: "core", move: "spring" });
}

export function carryVault(run: MoveRun | null): void {
  if (run?.id !== "vault" || run.t < VAULT.from) {
    return;
  }
  hero.vx = hero.ground ? 0 : (hero.face * run.n) / VAULT.airtime;
  springOff();
}
