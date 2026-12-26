import type { Enemy } from "../../../types/enemy";
import type { SwordKind } from "../sword";

export interface OutSword {
  x: number;
  flying: boolean;
  taken: boolean;
}

const thrown = new WeakMap<Enemy, OutSword[]>();
const awake = new WeakSet<Enemy>();
let woken = false;

export const swordsOf = (e: Enemy): readonly OutSword[] => thrown.get(e) ?? [];

export function addSword(e: Enemy, sword: OutSword): void {
  thrown.set(e, [...swordsOf(e), sword]);
}

export function dropSword(e: Enemy, sword: OutSword): void {
  thrown.set(
    e,
    swordsOf(e).filter((s) => s !== sword),
  );
}

export const isAwake = (e: Enemy): boolean => awake.has(e);

export function wake(e: Enemy): void {
  awake.add(e);
  woken = true;
}

export const fieldAwake = (): boolean => woken;

export function forgetKnight(): void {
  woken = false;
}

export const bladeOf = (e: Enemy): SwordKind => (isAwake(e) ? "lost" : "old");
