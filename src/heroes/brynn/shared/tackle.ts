import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { BlowAnswer } from "../../../types/moves";

const TACKLES: ReadonlySet<string> = new Set(["tackle", "ram"]);

/** Battering Ram carries the tackle twice as far */
export const tackleMove = (): string => (tech("br_tackle") > 0 ? "ram" : "tackle");

/** Battering Ram at rank two: a gold blow that meets the tackle's armour is countered */
export function tackleCounter(): BlowAnswer {
  const run = hero.run;
  const armor = run?.def.armor;
  if (!run || !armor || !TACKLES.has(run.id) || tech("br_tackle") < 2) {
    return null;
  }
  return run.t >= armor[0] && run.t <= armor[1] ? { kind: "counter" } : null;
}
