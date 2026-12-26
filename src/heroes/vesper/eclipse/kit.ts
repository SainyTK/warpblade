import { evade, own, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { SHADOW_MOVES } from "../base/toolMoves";
import { AIR_STEPS } from "../base/weaveMoves";
import {
  type ArtsState,
  artsBegan,
  artsLanded,
  duelGain,
  freshArts,
  hourPace,
  landFromAir,
  stealHour,
  tickHour,
} from "../shared/arts";
import { type BalanceState, balanceGauge, freshBalance } from "../shared/balance";
import { isBladeMark } from "../shared/blades";
import { FEEBLE_RUN, isFeeble, landBlade, shapeBlade, weaken } from "../shared/blows";
import { markBack } from "../shared/farSide";
import { freshMarks, type MarkState, mark, markViews, tickMarks } from "../shared/marks";
import { freshShadow, type ShadowState, shadowDance, shadowOut, shadowReady, tickShadow } from "../shared/shadow";
import { FLOW_BLADES, TURNS, TWINS } from "./blades";
import { type BreakState, breakAtDawn, freshBreaks, watchBreaks } from "./breakingDawn";
import { freshTrade, type TradeState, tradeCut } from "./brightTrade";
import { corona, pressCorona } from "./corona";
import { type FallState, freshFall, landFromSky, noteAirStep, turnsInAir } from "./fallingSuns";
import { freshNight, type NightState, nightGain, spoilNight } from "./flawlessNight";
import { type FlowState, freshFlow, pressFlow } from "./flow";
import { FLOW_STEPS, TWIN_STEPS } from "./flowMoves";
import { fillHalo, freshHalo, type HaloState, haloViews, inEclipse, tickHalo } from "./halo";
import { ECLIPSE_TOOLS } from "./toolMoves";

interface DancerState
  extends ArtsState,
    BalanceState,
    MarkState,
    ShadowState,
    FlowState,
    HaloState,
    BreakState,
    TradeState,
    FallState,
    NightState {}

const STEP_WINDOW = 0.3;
const fed = new WeakSet<MoveRun>();
const SHADOW_HALO = 0.5;
const FULL_HALO = 100;
const ECLIPSE_TAKES = 0.4;

function pressCore(): boolean {
  if (shadowOut()) {
    return start("swap");
  }
  return !shadowReady() || start("shadow");
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressFlow("dusk");
    case "heavy":
      return pressFlow("dawn");
    case "evade":
      return evade();
    case "core":
      return pressCore();
    case "skill":
      return pressCorona();
    case "burst":
      return spendBurst() && start("burst");
  }
}

function began(run: MoveRun): void {
  weaken(run);
  artsBegan(run);
  noteAirStep(run);
}

function ended(run: MoveRun): void {
  if (run.id === "shadow" || run.id === "swap") {
    shadowDance(own<DancerState>().danced);
  }
}

function landed(hit: Landed): void {
  artsLanded(hit);
  landSteps(hit);
  markBack(hit);
}

function landSteps(hit: Landed): void {
  const move = hit.move;
  if (!move) {
    return;
  }
  if (move === "shadow" && isBladeMark(hit.spec.tag)) {
    landBlade(hit, hit.spec.tag);
    if (tech("ve_ed_dance") > 1) {
      fillHalo(false, SHADOW_HALO);
    }
    return;
  }
  if (move === "swap" || TWINS.has(move)) {
    mark(hit.foe, "both");
    if (move === "swap") {
      tradeCut();
    }
    return;
  }
  const blade = FLOW_BLADES[move];
  if (!blade) {
    return;
  }
  landBlade(hit, blade);
  breakAtDawn(hit);
  const run = hero.run;
  if (!isFeeble(hit) && run?.id === move && !fed.has(run)) {
    fed.add(run);
    fillHalo(TURNS.has(move) || turnsInAir(move));
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const run = hero.run;
  if (blow.red || run?.id !== "evade" || run.t > STEP_WINDOW) {
    return inEclipse() ? { kind: "soak", share: ECLIPSE_TAKES } : null;
  }
  if (tech("ve_ed_step") > 1) {
    own<DancerState>().halo = FULL_HALO - 1;
    fillHalo(true);
  }
  return { kind: "counter" };
}

const TURN_PULL = { pull: 8 } as const;

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.def.hits?.includes(spec)) {
    return spec;
  }
  if (run.id === "evade" && tech("ve_ed_step") > 0) {
    return { ...spec, every: 0.06 };
  }
  const blade = FLOW_BLADES[run.id];
  if (!blade) {
    return spec;
  }
  const turned = TURNS.has(run.id) ? turnShape(spec) : spec;
  return shapeBlade(turned, blade, run.n === FEEBLE_RUN, false);
}

function turnShape(spec: HitSpec): HitSpec {
  const [x0, y0, x1, y1] = spec.box;
  const reach = tech("ve_ed_turn") > 0 ? { ...spec, box: [x0 * 1.6, y0, x1, y1] as const } : spec;
  return tech("ve_ed_turn") > 1 ? { ...reach, ...TURN_PULL, push: undefined } : reach;
}

function tick(dt: number): void {
  tickMarks(dt);
  tickShadow(dt);
  tickHour(dt);
  watchBreaks();
  if (tickHalo(dt) && tech("ve_ed_sun") > 1) {
    corona();
  }
}

export const ECLIPSE_DANCER: HeroKit = {
  moves: { ...FLOW_STEPS, ...TWIN_STEPS, ...AIR_STEPS, ...SHADOW_MOVES, ...ECLIPSE_TOOLS },
  own: (): DancerState => ({
    ...freshArts(),
    ...freshBalance(),
    ...freshMarks(),
    ...freshShadow(),
    ...freshFlow(),
    ...freshHalo(),
    ...freshBreaks(),
    ...freshTrade(),
    ...freshFall(),
    ...freshNight(),
  }),
  press,
  tick,
  began,
  ended,
  shape,
  landed,
  meets,
  against: () => duelGain() * (inEclipse() ? nightGain() : 1),
  hurt: spoilNight,
  perfect: stealHour,
  landedOnFloor() {
    landFromAir();
    landFromSky();
  },
  haste: hourPace,
  views: () => [...haloViews(), ...markViews()],
  gauge: () => balanceGauge(inEclipse()),
};
