import { ascended, kit, own, start, tech } from "../../../combat";
import { LINK_SECONDS } from "../../../constants/walk";
import { hero } from "../../../game/state";
import { leaning, tip } from "../shared/balance";
import type { Blade, BladeMark } from "../shared/blades";
import { FEEBLE_RUN } from "../shared/blows";
import { type ShadowStep, shadowDance } from "../shared/shadow";
import { inEclipse } from "./halo";

const AIR_BLOWS = 3;
const DANCE = 3;
const LONG_DANCE = 5;
const MOST_CHAIN = 9;
const AIR: Readonly<Record<Blade, string>> = { dusk: "airDusk", dawn: "airDawn" };
const TWIN: Readonly<Record<Blade, string>> = { dusk: "twinDusk", dawn: "twinDawn" };
const TURN: Readonly<Record<Blade, string>> = { dusk: "edDuskTurn", dawn: "edDawnTurn" };
const STEPS: Readonly<Record<Blade, readonly [string, string]>> = {
  dusk: ["edDusk1", "edDusk2"],
  dawn: ["edDawn1", "edDawn2"],
};

export interface FlowState {
  flowLast: Blade | null;
  flowSame: number;
  /** her last steps, for the shadow to dance */
  danced: ShadowStep[];
}

export const freshFlow = (): FlowState => ({ flowLast: null, flowSame: 0, danced: [] });

export const danceLength = (): number => (tech("ve_ed_dance") > 0 ? LONG_DANCE : DANCE);

function remember(id: string, mark: BladeMark): void {
  const state = own<FlowState>();
  const def = kit().moves[id];
  if (!def) {
    return;
  }
  state.danced = [...state.danced, { def, mark }].slice(-danceLength());
  if (inEclipse() && ascended("ve_twin_suns")) {
    shadowDance([{ def, mark }]);
  }
}

function pressAir(blade: Blade): boolean {
  if (hero.airBlows >= AIR_BLOWS) {
    return false;
  }
  const twin = inEclipse();
  const id = twin ? "twinAir" : AIR[blade];
  if (!start(id, { n: !twin && leaning(blade) ? FEEBLE_RUN : 0 })) {
    return false;
  }
  if (!twin) {
    tip(blade);
  }
  hero.airBlows++;
  return true;
}

function stepFor(blade: Blade): string {
  const state = own<FlowState>();
  if (inEclipse()) {
    return TWIN[blade];
  }
  if (state.flowLast !== null && state.flowLast !== blade) {
    return TURN[blade];
  }
  return STEPS[blade][state.flowSame % 2];
}

/** J or K: the next step of the dance; a change of blade turns, both blades strike in Eclipse */
export function pressFlow(blade: Blade): boolean {
  if (!hero.ground) {
    return pressAir(blade);
  }
  const state = own<FlowState>();
  if (hero.chain === 0) {
    Object.assign(state, { flowLast: null, flowSame: 0 });
  }
  const twin = inEclipse();
  const id = stepFor(blade);
  if (!start(id, { n: !twin && leaning(blade) ? FEEBLE_RUN : 0 })) {
    return false;
  }
  if (!twin) {
    tip(blade);
  }
  state.flowSame = state.flowLast === blade ? state.flowSame + 1 : 0;
  state.flowLast = blade;
  hero.chain = Math.min(MOST_CHAIN, hero.chain + 1);
  hero.link = LINK_SECONDS;
  remember(id, twin ? "both" : blade);
  return true;
}
