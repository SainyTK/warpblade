import { ARMOR_TAKEN, BREAKS, BURST, COUNTER } from "../constants/duel";
import { game, hero } from "../game/state";
import type { FoeBlow } from "../types/moves";
import { counterBlow, perfectEvade } from "./evade";
import { kit } from "./form";
import { giveBurst } from "./meters";
import { dropRank } from "./rank";
import { cutRun } from "./run";

/** what a foe's blow comes to: nothing, or a share of its damage with or without knocking the hero back */
export type BlowOutcome = { share: 0 } | { share: number; knocks: boolean };

const MISSED: BlowOutcome = { share: 0 };

const within = (span: readonly [number, number] | undefined, t: number): boolean =>
  span !== undefined && t >= span[0] && t <= span[1];

/** a foe's blow reaches the hero: the evade, the kit's own answer, a move's armor, and then the body */
export function meetBlow(blow: FoeBlow): BlowOutcome {
  if (hero.slip > 0) {
    perfectEvade(blow);
    hero.inv = Math.max(hero.inv, COUNTER.safe);
    return MISSED;
  }
  const run = hero.run;
  if (hero.inv > 0 || within(run?.def.safe, run?.t ?? 0)) {
    return MISSED;
  }
  const answer = kit().meets?.(blow) ?? null;
  if (answer?.kind === "counter") {
    counterBlow(blow, answer.breaks ?? BREAKS.counter, answer.stagger ?? COUNTER.stagger);
    return MISSED;
  }
  if (answer?.kind === "evade" || answer?.kind === "stop") {
    return MISSED;
  }
  if (answer?.kind === "soak") {
    return { share: answer.share, knocks: false };
  }
  if (!blow.red && within(run?.def.armor, run?.t ?? 0)) {
    return { share: ARMOR_TAKEN, knocks: false };
  }
  return { share: 1, knocks: true };
}

/** the hero took a blow */
export function sufferBlow(damage: number, knocks: boolean): void {
  dropRank();
  giveBurst(BURST.hurt);
  hero.struckAt = game.clock;
  kit().hurt?.(damage);
  if (knocks) {
    cutRun();
    hero.chain = 0;
  }
}
