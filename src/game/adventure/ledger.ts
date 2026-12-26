import { SURGE } from "../../constants/crystalSurge";
import type { Enemy } from "../../types/enemy";
import { isRiftGate } from "../../utils/riftGate";
import { defense } from "./defense";
import { breakGate } from "./gates";
import { provoke } from "./hunt";
import { mayRise } from "./risen";
import { chargeCrystal } from "./surge";

export function recordStageDamage(enemy: Enemy, amount: number): void {
  if (!defense) return;
  provoke(enemy);
  if (!defense.authored.has(enemy)) return;
  defense.damage += Math.max(0, Math.min(enemy.hp, amount)) / enemy.max;
}

export function recordStageKill(enemy: Enemy): void {
  if (!defense) return;
  if (isRiftGate(enemy)) {
    breakGate(defense, enemy);
    return;
  }
  chargeCrystal(defense, enemy.elite ? SURGE.perElite : SURGE.perKill);
  if (defense.authored.delete(enemy)) defense.foesDefeated++;
  mayRise(defense, enemy);
}
