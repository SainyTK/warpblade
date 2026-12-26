import { GROUND } from "../../../constants/stage";
import { clampStageX, summonFoe } from "../../../game/adventure";
import { addDevice } from "../../../game/devices";
import { game, lights } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";
import { HIVE_LIGHT } from "../colors";
import { splash } from "../honey";

const SLOTS = 4;
const HATCH_SECONDS = 4.2;
const EGG = { half: 9, tall: 22 } as const;
const XP_SHARE = 0.2;
const HATCHES = ["workerbee", "combgrub"] as const;
const MOST_YOUNG = 6;

export interface BroodCell {
  x: number;
  age: number;
  jolt: number;
}

const cells: (BroodCell | null)[] = Array.from({ length: SLOTS }, () => null);
let laid = 0;

export const broodCells = (): readonly BroodCell[] => cells.filter((cell) => cell !== null);

export const ripeness = (cell: BroodCell): number => cell.age / HATCH_SECONDS;

function smash(slot: number): void {
  const cell = cells[slot];
  if (!cell) {
    return;
  }
  cells[slot] = null;
  splash(cell.x, GROUND - EGG.tall / 2);
  vfx({ kind: "book", book: "burst", x: cell.x, y: GROUND - 11, ramp: RAMPS.amber, size: 44, life: 0.24 });
  vfx({ kind: "sparks", x: cell.x, y: GROUND - 12, ramp: RAMPS.gold, count: 12, speed: 150, gravity: 320, life: 0.4 });
  shake(0.12, 1.6);
  sfx.shatter(0.8);
}

function hatch(slot: number, cell: BroodCell): void {
  cells[slot] = null;
  laid++;
  splash(cell.x, GROUND - 8);
  lights.add(cell.x, GROUND - 12, 40, HIVE_LIGHT, 0.6, 0.4);
  sfx.surge();
  const young = game.enemies.filter((e) => e.fodder && e.hp > 0).length;
  if (young >= MOST_YOUNG) {
    return;
  }
  const type = HATCHES[laid % HATCHES.length];
  game.enemies.push(summonFoe(type, cell.x, type === "workerbee" ? GROUND - 24 : GROUND, XP_SHARE));
}

export function resetBrood(): void {
  cells.fill(null);
  laid = 0;
  for (let slot = 0; slot < SLOTS; slot++) {
    addDevice({
      box() {
        const x = cells[slot]?.x ?? 0;
        return [x - EGG.half, GROUND - EGG.tall, x + EGG.half, GROUND];
      },
      ready: () => cells[slot] !== null,
      struck: () => smash(slot),
    });
  }
}

function layCell(at: number): void {
  const slot = cells.indexOf(null);
  if (slot < 0) {
    return;
  }
  const x = clampStageX(at, 24);
  cells[slot] = { x, age: 0, jolt: 1 };
  splash(x, GROUND - 4);
}

export function updateBrood(dt: number): void {
  cells.forEach((cell, slot) => {
    if (!cell) {
      return;
    }
    cell.age += dt;
    cell.jolt = Math.max(0, cell.jolt - dt * 3);
    if (cell.age >= HATCH_SECONDS) {
      hatch(slot, cell);
    }
  });
}

export const abandonBrood = (): void => cells.forEach((_, slot) => smash(slot));

export const layRow = (e: Enemy, gaps: readonly number[]): void => {
  for (const gap of gaps) {
    layCell(e.x + e.face * gap);
  }
};
