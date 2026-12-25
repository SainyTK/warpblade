import { ascended, own, strikeFoe, tech } from "../../../combat";
import { ignite } from "../../../game/enemies/burn";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { VfxRamp } from "../../../types/stageView";
import { RAMPS, vfx } from "../../../vfx";

export type Shell = "fire" | "ice" | "shock";

export interface ShellState {
  shell: Shell;
  formerShell: Shell | null;
}

const ORDER: readonly Shell[] = ["fire", "ice", "shock"];
const NAMES: Readonly<Record<Shell, string>> = { fire: "FIRE", ice: "ICE", shock: "SHOCK" };
const RAMP: Readonly<Record<Shell, VfxRamp>> = { fire: RAMPS.amber, ice: RAMPS.crystal, shock: RAMPS.storm };
const FULL = 3;
const BURN = { seconds: 1.2, perLevel: 0.8, long: 2 } as const;
const CHILL = { seconds: 1, perLevel: 0.6, frozen: 1.6 } as const;
const CHAIN = { reach: 64, far: 2, count: 2, power: 0.7, breaks: 0.5, shock: 0.25 } as const;

export const freshShells = (): ShellState => ({ shell: "fire", formerShell: null });

export const shellNow = (): Shell => own<ShellState>().shell;

export const shellName = (shell: Shell): string => NAMES[shell];

export const shellRamp = (shell: Shell = shellNow()): VfxRamp => RAMP[shell];

export function turnShell(): Shell {
  const state = own<ShellState>();
  state.formerShell = state.shell;
  state.shell = ORDER[(ORDER.indexOf(state.shell) + 1) % ORDER.length];
  return state.shell;
}

function chain(from: Enemy, level: number, struck: Set<Enemy>, hops: number): void {
  const reach = CHAIN.reach * (tech("ca_si_shock") > 0 ? CHAIN.far : 1);
  const [x, y] = enemyCenter(from);
  const near = game.enemies
    .filter((e) => e.hp > 0 && !struck.has(e))
    .map((e) => ({ e, gap: Math.hypot(enemyCenter(e)[0] - x, enemyCenter(e)[1] - y) }))
    .filter(({ gap }) => gap <= reach)
    .sort((a, b) => a.gap - b.gap)
    .slice(0, CHAIN.count);
  for (const { e } of near) {
    struck.add(e);
    const [tx, ty] = enemyCenter(e);
    vfx({
      kind: "book",
      book: "lightning",
      x: (x + tx) / 2,
      y: (y + ty) / 2,
      ramp: RAMP.shock,
      size: Math.hypot(tx - x, ty - y),
      angle: (Math.atan2(y - ty, tx - x) * 180) / Math.PI,
      stretch: 0.3,
      life: 0.14,
    });
    e.shock = Math.max(e.shock, CHAIN.shock);
    strikeFoe(e, { power: CHAIN.power * level, breaks: CHAIN.breaks, push: 20 }, { kind: "core", move: "shock" });
  }
  if (hops > 0) {
    for (const { e } of near) {
      chain(e, level, struck, hops - 1);
    }
  }
}

function applyOne(foe: Enemy, level: number, shell: Shell, struck: Set<Enemy>): void {
  if (shell === "fire") {
    ignite(foe, (BURN.seconds + BURN.perLevel * level) * (tech("ca_si_fire") > 0 ? BURN.long : 1));
    return;
  }
  if (shell === "ice") {
    foe.chill = Math.max(foe.chill, CHILL.seconds + CHILL.perLevel * level);
    if (level >= (tech("ca_si_ice") > 0 ? FULL - 1 : FULL)) {
      foe.frozen = Math.max(foe.frozen, CHILL.frozen);
    }
    return;
  }
  foe.shock = Math.max(foe.shock, CHAIN.shock);
  chain(foe, level, struck, tech("ca_si_shock") > 1 ? 1 : 0);
}

export function applyShell(foes: readonly Enemy[], level: number, shells: readonly Shell[] = loadedShells()): void {
  const struck = new Set(foes);
  for (const foe of foes) {
    if (foe.hp <= 0) {
      continue;
    }
    for (const shell of shells) {
      applyOne(foe, level, shell, struck);
    }
  }
}

export function loadedShells(): Shell[] {
  const state = own<ShellState>();
  return ascended("ca_twin") && state.formerShell ? [state.shell, state.formerShell] : [state.shell];
}

export const everyShell = (): readonly Shell[] => ORDER;
