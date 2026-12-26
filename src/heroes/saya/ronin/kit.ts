import { ascended, evade, formRamp, own, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import {
  type ArtsState,
  artsBegan,
  artsEnded,
  breathMeets,
  endQuietly,
  freshArts,
  lowerMoon,
  readyAfterDodge,
  springBack,
} from "../shared/arts";
import { PERFECT_DRAWS } from "../shared/drawMoves";
import {
  type AirDrawState,
  clearAirDraw,
  type DrawPrice,
  drawPrice,
  freshAirDraw,
  isPerfect,
  noteAirDraw,
  paidPerfect,
  pressDraw,
  startFreeDraw,
  type Taps,
  unleashDraw,
} from "../shared/draws";
import { type FocusState, freshFocus, giveFocus, tickFocus } from "../shared/focus";
import { focusGauge } from "../shared/focusGauge";
import { glintViews } from "../shared/glint";
import { perfectReach, shapePerfect } from "../shared/reach";
import { hoverStance, landStance, stanceRun, tickStance } from "../shared/stance";
import { freshTaps, type TapState, tickTaps } from "../shared/taps";
import type { Glint } from "../shared/timing";
import { anyWound, freshWounds, openWound, tickWounds, type WoundState } from "../shared/wounds";
import { type BareState, bareSteel, freshBare } from "./bareSteel";
import { type ChainState, chainDraw, chainFelled, chaining, freshChain, openChain, tickChain } from "./chain";
import { pressFlash } from "./flashDraw";
import { STORM_DRAW, STORM_MOVES } from "./moves";
import { landSpark } from "./spark";
import { boltAfterDraw, freshStorm, type StormState, takeStance, thunderDraw, tickStorm } from "./storm";
import { walkCuts } from "./stormWalk";
import { woundCap } from "./thunder";
import { GROUND_BOLT } from "./thunderRoad";

interface RoninState
  extends ArtsState,
    FocusState,
    WoundState,
    TapState,
    AirDrawState,
    ChainState,
    StormState,
    BareState {}

const TAPS: Taps = ["tap1", "tap2"];
const COUNTER_LATE = 0.05;

export function stormGlint(): Glint {
  const { at, span } = STORM_DRAW.glint;
  return { at, span: tech("sa_glint") > 0 ? span * 1.5 : span };
}

function stormPrice(): DrawPrice {
  if (thunderDraw()) {
    return "free";
  }
  return bareSteel() ? drawPrice(true) : drawPrice();
}

function pressLight(): boolean {
  if (chaining() && chainDraw()) {
    return start("chainDraw", { face: hero.face });
  }
  return pressDraw(TAPS, stormPrice);
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight();
    case "heavy":
      return start(anyWound() ? "call" : "chop");
    case "evade":
      return evade();
    case "core":
      return pressFlash();
    case "skill":
      return start("thunder");
    case "burst":
      return spendBurst() && start("raijin");
  }
}

function began(run: MoveRun): void {
  artsBegan(run);
  if (run.id === "thunder") {
    takeStance();
  }
  if (PERFECT_DRAWS.has(run.id)) {
    boltAfterDraw(perfectReach(STORM_DRAW.perfect.reach));
  }
}

const shape = (spec: HitSpec, run: MoveRun | null): HitSpec =>
  run && PERFECT_DRAWS.has(run.id) ? shapePerfect(spec) : spec;

function landed(hit: Landed): void {
  endQuietly(hit, woundCap());
  const split = (hit.move === "chop" || hit.move === GROUND_BOLT) && tech("sa_rn_chop") > 1;
  if (isPerfect(hit) || split) {
    openWound(hit.foe, 1, woundCap());
  }
  if (paidPerfect(hit)) {
    giveFocus();
  }
  landSpark(hit);
}

function felled(hit: Landed): void {
  chainFelled(hit);
  if (hit.move === "thunder" && tech("sa_rn_thunder") > 1) {
    giveFocus();
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  if (ascended("sa_asc_eye") && chaining()) {
    return { kind: "stop" };
  }
  const run = stanceRun();
  const glint = stormGlint();
  const shut = blow.red && tech("sa_rn_red") < 2;
  if (!run || shut || run.t < glint.at || run.t > glint.at + glint.span + COUNTER_LATE) {
    return breathMeets(blow, glint);
  }
  giveFocus();
  startFreeDraw();
  if (tech("sa_rn_red") > 0) {
    openChain();
  }
  return { kind: "counter", breaks: 2 };
}

function tick(dt: number): void {
  tickFocus(dt);
  tickTaps(dt);
  tickChain(dt);
  tickStorm(dt);
  tickWounds(dt, formRamp());
  walkCuts();
  springBack(stormGlint());
  tickStance(stormGlint());
  unleashDraw(stormGlint(), TAPS);
  hoverStance();
}

export const STORM_RONIN: HeroKit = {
  moves: STORM_MOVES,
  own: (): RoninState => ({
    ...freshArts(),
    ...freshFocus(),
    ...freshWounds(),
    ...freshTaps(),
    ...freshAirDraw(),
    ...freshChain(),
    ...freshStorm(),
    ...freshBare(),
  }),
  press,
  tick,
  began,
  ended(run) {
    artsEnded(run);
    noteAirDraw(run);
  },
  perfect: readyAfterDodge,
  shape,
  landed,
  felled,
  meets,
  landedOnFloor() {
    clearAirDraw();
    lowerMoon();
    landStance();
  },
  views() {
    const run = stanceRun();
    return run ? glintViews(run.t, stormGlint()) : [];
  },
  pace: () => (stanceRun() && tech("sa_glint") > 1 ? 1 / STORM_DRAW.slide : 1),
  gauge: () => focusGauge(chaining() || own<RoninState>().thunder > 0),
};
