import { ascended, own, tech } from "../../../combat";
import { ignite } from "../../../game/enemies/burn";
import type { Enemy } from "../../../types/enemy";
import type { VfxRamp } from "../../../types/stageView";
import { RAMPS } from "../../../vfx";
import { shock } from "./arcs";
import { bursts, steam } from "./steam";

export type Shell = "fire" | "ice" | "shock";

export interface ShellState {
  shell: Shell;
  formerShell: Shell | null;
  carried: readonly Shell[];
}

const ORDER: readonly Shell[] = ["fire", "ice", "shock"];
const NAMES: Readonly<Record<Shell, string>> = { fire: "FIRE", ice: "ICE", shock: "SHOCK" };
const RAMP: Readonly<Record<Shell, VfxRamp>> = { fire: RAMPS.amber, ice: RAMPS.crystal, shock: RAMPS.storm };
const FULL = 3;
const BURN = { seconds: 1.2, perLevel: 0.8, long: 2 } as const;
const CHILL = { seconds: 1, perLevel: 0.6, frozen: 1.6 } as const;

export const freshShells = (): ShellState => ({ shell: "fire", formerShell: null, carried: [] });

export const shellNow = (): Shell => own<ShellState>().shell;

export const shellName = (shell: Shell): string => NAMES[shell];

export const shellRamp = (shell: Shell = shellNow()): VfxRamp => RAMP[shell];

export function turnShell(): Shell {
  const state = own<ShellState>();
  state.formerShell = state.shell;
  state.shell = ORDER[(ORDER.indexOf(state.shell) + 1) % ORDER.length];
  return state.shell;
}

export const mixed = (): boolean => ascended("ca_mixed");

export function carryRound(): void {
  if (mixed()) {
    const state = own<ShellState>();
    state.carried = [...state.carried, state.shell];
    turnShell();
  }
}

export function emptyBreech(): void {
  own<ShellState>().carried = [];
}

function applyOne(foe: Enemy, level: number, shell: Shell, struck: Set<Enemy>): void {
  if (bursts(foe, shell)) {
    steam(foe);
    return;
  }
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
  shock(foe, level, struck);
}

export function applyShell(foes: readonly Enemy[], level: number, shells: readonly Shell[] = firedShells()): void {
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

export function readyShells(): readonly Shell[] {
  const { shell, formerShell } = own<ShellState>();
  return ascended("ca_twin") && formerShell ? [shell, formerShell] : [shell];
}

export function firedShells(): readonly Shell[] {
  const { carried } = own<ShellState>();
  return carried.length > 0 ? [...new Set(carried)] : readyShells();
}

export const everyShell = (): readonly Shell[] => ORDER;
