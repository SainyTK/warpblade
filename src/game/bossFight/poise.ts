import type { Enemy } from "../../types/enemy";

export interface Poise {
  fill: number;
  broken: number;
  shown: number;
}

const SHOWN_SECONDS = 1.2;

export const freshPoise = (): Poise => ({ fill: 0, broken: 0, shown: 0 });

export function breakPoise(p: Poise, seconds: number): void {
  p.broken = seconds;
  p.shown = SHOWN_SECONDS;
}

export function updatePoise(p: Poise, boss: Enemy, dt: number): void {
  const { breakLeft, breakMax, broken } = boss.duel;
  p.shown = Math.max(0, p.shown - dt);
  p.broken = broken;
  p.fill = broken > 0 ? 1 : breakMax > 0 ? 1 - breakLeft / breakMax : 0;
}
