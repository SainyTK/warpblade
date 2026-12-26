import { PACT_POWER } from "../../constants/pacts";
import { game } from "../../game/state";
import { hasTrait } from "../../store/bonds";

const { perKill, most, seconds } = PACT_POWER.butcher;

const streak = { kills: 0, until: 0 };

export function resetStreak(): void {
  Object.assign(streak, { kills: 0, until: 0 });
}

export function noteBondKill(): void {
  if (!hasTrait("butcher")) {
    return;
  }
  streak.kills = game.t <= streak.until ? streak.kills + 1 : 1;
  streak.until = game.t + seconds;
}

export const streakPower = (): number =>
  hasTrait("butcher") && game.t <= streak.until ? Math.min(most, streak.kills * perKill) : 0;

export function loseStreak(): boolean {
  const had = streakPower() > 0;
  resetStreak();
  return had;
}
