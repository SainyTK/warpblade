import { endString, own, start, tech } from "../../../combat";
import { LINK_SECONDS } from "../../../constants/walk";
import { hero } from "../../../game/state";
import { leaning, tip } from "../shared/balance";
import type { Blade } from "../shared/blades";
import { FEEBLE_RUN } from "../shared/blows";
import { FINISHER_IDS } from "./finisherMoves";

const STEPS = 5;
const SHORT_STEPS = 4;
const AIR_BLOWS = 3;
const AIR_MOVES: Readonly<Record<Blade, string>> = { dusk: "airDusk", dawn: "airDawn" };

export interface WeaveState {
  /** the blades of the weave so far, in order */
  weave: Blade[];
  /** the blade of the fifth step, which a plain finisher marks */
  ender: Blade;
}

export const freshWeave = (): WeaveState => ({ weave: [], ender: "dusk" });

/** how often the blades changed over the weave: 0 to 4 */
export const changesOf = (weave: readonly Blade[]): number =>
  weave.filter((blade, i) => i > 0 && blade !== weave[i - 1]).length;

export function weaveSoFar(): readonly Blade[] {
  const state = own<WeaveState>();
  if (hero.chain === 0) {
    state.weave = [];
  }
  return state.weave;
}

function finisherFor(weave: readonly Blade[]): string {
  const lift = tech("ve_finish") > 0 ? 1 : 0;
  return FINISHER_IDS[Math.min(FINISHER_IDS.length - 1, changesOf(weave) + lift)];
}

function pressStep(blade: Blade, id: string): boolean {
  if (!start(id, { n: leaning(blade) ? FEEBLE_RUN : 0 })) {
    return false;
  }
  tip(blade);
  return true;
}

/** J or K: the next step of the weave, the finisher after the fifth, or a blow in the air */
export function pressWeave(blade: Blade): boolean {
  if (!hero.ground) {
    if (hero.airBlows >= AIR_BLOWS || !pressStep(blade, AIR_MOVES[blade])) {
      return false;
    }
    hero.airBlows++;
    return true;
  }
  const state = own<WeaveState>();
  const weave = weaveSoFar();
  if (weave.length >= (tech("ve_finish") > 1 ? SHORT_STEPS : STEPS)) {
    const ender = weave[weave.length - 1];
    if (!start(finisherFor(weave), { n: leaning(ender) ? FEEBLE_RUN : 0 })) {
      return false;
    }
    state.ender = ender;
    state.weave = [];
    endString();
    return true;
  }
  if (!pressStep(blade, `${blade}${weave.length + 1}`)) {
    return false;
  }
  state.weave = [...weave, blade];
  hero.chain = state.weave.length;
  hero.link = LINK_SECONDS;
  return true;
}
