import { ascended, kit, own, start, tech } from "../../../combat";
import { LINK_SECONDS } from "../../../constants/walk";
import { hero } from "../../../game/state";
import { airBlowsIn } from "../shared/arts";
import { leaning, tip } from "../shared/balance";
import type { Blade, BladeMark } from "../shared/blades";
import { FEEBLE_RUN } from "../shared/blows";
import { type ShadowStep, shadowDance } from "../shared/shadow";
import { inEclipse } from "./halo";

const AIR_BLOWS = 3;
const DANCE = 3;
const LONG_DANCE = 5;
const MOST_CHAIN = 9;
const PER_STEP = 0.0625;
const TURNING_AFTER = 5;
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
  danced: ShadowStep[];
}

export const freshFlow = (): FlowState => ({ flowLast: null, flowSame: 0, danced: [] });

const danceLength = (): number => (tech("ve_ed_dance") > 0 ? LONG_DANCE : DANCE);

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
  if (hero.airBlows >= airBlowsIn(AIR_BLOWS)) {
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

const dancePower = (): number => (tech("ve_ed_long") > 0 ? 1 + PER_STEP * Math.min(MOST_CHAIN - 1, hero.chain) : 1);

const allTurning = (): boolean => tech("ve_ed_long") > 1 && hero.chain >= TURNING_AFTER;

function stepFor(blade: Blade): string {
  const state = own<FlowState>();
  if (inEclipse()) {
    return TWIN[blade];
  }
  if (allTurning() || (state.flowLast !== null && state.flowLast !== blade)) {
    return TURN[blade];
  }
  return STEPS[blade][state.flowSame % 2];
}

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
  if (!start(id, { n: !twin && leaning(blade) ? FEEBLE_RUN : 0, power: dancePower() })) {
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
