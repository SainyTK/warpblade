import { PACT_POWER } from "../../constants/pacts";
import { game, hero, progress } from "../../game/state";
import { hasTrait } from "../../store/bonds";
import { RAMPS, vfx } from "../../vfx";
import { giveEnergy } from "../meters";
import { loseStreak, resetStreak } from "./streak";

const CHEST = 18;
const SAFE = 1.6;

const shield = { stoneAt: 0, windSpent: false };

export function resetBondShield(): void {
  Object.assign(shield, { stoneAt: 0, windSpent: false });
  resetStreak();
}

export function softened(taken: number): number {
  const lost = loseStreak();
  if (hasTrait("frostAnswer") || lost) {
    giveEnergy(-PACT_POWER.frost.missEnergy);
  }
  if (!hasTrait("stoneSkin") || game.t < shield.stoneAt) {
    return taken;
  }
  shield.stoneAt = game.t + PACT_POWER.stone.every;
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: RAMPS.gold, radius: 30, life: 0.3, bend: 0.2 });
  return taken * PACT_POWER.stone.taken;
}

export function catchFall(): boolean {
  if (!hasTrait("secondWind") || shield.windSpent) {
    return false;
  }
  shield.windSpent = true;
  hero.hp = progress.stats.hp * PACT_POWER.wind.hp;
  hero.inv = SAFE;
  vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp: RAMPS.crystal, radius: 70, life: 0.5, bend: 0.8 });
  return true;
}
