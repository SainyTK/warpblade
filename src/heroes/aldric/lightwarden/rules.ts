import { ascended } from "../../../combat";
import { hero } from "../../../game/state";
import type { ChargeRules } from "../shared/charge";
import type { GuardRules } from "../shared/guard";
import { OATH } from "../shared/oath";
import { rebuke } from "../shared/rebuke";
import { heroHallowed, layPatch } from "./hallowed";
import { judgePatches } from "./judged";
import { lightwardenMoves } from "./moves";
import { countNoon } from "./noon";
import { callPillars } from "./pillars";

const PILLAR = { power: 1.4, perOath: 0.02, sunfall: 1.2 } as const;
const DAWN_PATCH = 2.2;

export const GUARD_RULES: GuardRules = {
  perfect: 0.24,
  turn: 0.45,
  red: 0.5,
  pace: 0,
  armed: () => true,
  holdsRed: () => ascended("al_sanctuary") && heroHallowed(),
  stopped(_, perfect) {
    layPatch(hero.x, hero.y);
    if (!perfect) {
      return;
    }
    rebuke();
    countNoon();
    if (ascended("al_sunfall")) {
      callPillars(PILLAR.sunfall, 1);
    }
  },
};

export const CHARGE_RULES: ChargeRules = {
  slammed(x, foes) {
    if (foes.length > 0) {
      layPatch(x, hero.y);
    }
  },
};

export const LIGHTWARDEN_MOVES = lightwardenMoves({
  judged(spent) {
    callPillars(PILLAR.power + PILLAR.perOath * spent, spent >= OATH.mark ? 2 : 1);
    judgePatches(spent);
  },
  dawnFell: () => layPatch(hero.x, hero.y, DAWN_PATCH),
});
