import { ascended, evade, formRamp, spendBurst, start, tech } from "../../../combat";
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
import { burstWounds } from "../shared/burstWounds";
import { PERFECT_DRAWS } from "../shared/drawMoves";
import {
  type AirDrawState,
  clearAirDraw,
  freshAirDraw,
  isPerfect,
  noteAirDraw,
  paidPerfect,
  pressDraw,
  type Taps,
  unleashDraw,
} from "../shared/draws";
import { type FlowState, flowMeets, freshFlow, pressFlow, readyStep, tickFlow } from "../shared/flow";
import { type FocusState, freshFocus, giveFocus, tickFocus } from "../shared/focus";
import { focusGauge } from "../shared/focusGauge";
import { glintViews } from "../shared/glint";
import { shapePerfect } from "../shared/reach";
import { hoverStance, landStance, stanceRun, tickStance } from "../shared/stance";
import { freshStill, pressStill, type StillState, stilled, tickStill } from "../shared/stillness";
import { freshTaps, type TapState, tickTaps } from "../shared/taps";
import type { Glint } from "../shared/timing";
import { anyWound, freshWounds, openWound, tickWounds, type WoundState, woundsOn } from "../shared/wounds";
import { petalCap } from "./cap";
import { lastPetal } from "./lastPetal";
import { freshLone, type LoneState } from "./loneBlossom";
import { PETAL_DRAW, PETAL_MOVES } from "./moves";
import { petalWind } from "./petalWind";
import { PETAL_BURST, passWounds } from "./spread";

interface PetalState
  extends ArtsState,
    FocusState,
    WoundState,
    FlowState,
    StillState,
    TapState,
    AirDrawState,
    LoneState {}

const TAPS: Taps = ["tap1", "tap2"];
const STEP_EVERY = { plain: 0.8, quick: 0.4 } as const;
const GATHER_FAR = 1.6;
const DRAW_WOUNDS = { perfect: 2, deep: 3, other: 1 } as const;
const OTHER_DRAWS: ReadonlySet<string> = new Set(["hastyDraw", "airHasty", "tiredDraw", "airTired"]);

export function petalGlint(): Glint {
  const { at, span } = PETAL_DRAW.glint;
  return { at, span: tech("sa_glint") > 0 ? span * 1.5 : span };
}

function press(button: Button): boolean {
  if (stilled()) {
    return pressStill(button);
  }
  switch (button) {
    case "light":
      return pressDraw(TAPS);
    case "heavy":
      return start(anyWound() ? (tech("sa_sheathe") > 0 ? "quickSheathe" : "sheathe") : "rise");
    case "evade":
      return evade();
    case "core":
      return pressFlow(tech("sa_step") > 0 ? STEP_EVERY.quick : STEP_EVERY.plain);
    case "skill":
      return start("storm");
    case "burst":
      return spendBurst() && start("stillness");
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run) {
    return spec;
  }
  if (PERFECT_DRAWS.has(run.id)) {
    return shapePerfect(spec);
  }
  if ((run.id === "tap1" || run.id === "tap2") && tech("sa_pb_tap") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0, y0, x1 * GATHER_FAR, y1] };
  }
  return spec;
}

function began(run: MoveRun): void {
  artsBegan(run);
  if (PERFECT_DRAWS.has(run.id)) {
    petalWind();
  }
}

function drawWounds(hit: Landed): number {
  if (isPerfect(hit)) {
    return tech("sa_pb_draw") > 0 ? DRAW_WOUNDS.deep : DRAW_WOUNDS.perfect;
  }
  if (hit.move && OTHER_DRAWS.has(hit.move)) {
    return DRAW_WOUNDS.other;
  }
  if (hit.move === "rise" || hit.move === "flow") {
    return hit.move === "flow" && tech("sa_pb_step") > 0 ? 2 : 1;
  }
  return hit.move === "tap2" && tech("sa_pb_tap") > 1 ? 1 : 0;
}

function landed(hit: Landed): void {
  endQuietly(hit, petalCap());
  if (isPerfect(hit) && woundsOn(hit.foe) >= petalCap() && tech("sa_pb_draw") > 1) {
    burstWounds(PETAL_BURST, hit.foe);
  }
  openWound(hit.foe, drawWounds(hit), petalCap());
  if (paidPerfect(hit)) {
    giveFocus();
  }
}

function felled(hit: Landed): void {
  if (ascended("sa_asc_fall")) {
    passWounds(hit.foe, woundsOn(hit.foe));
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const passed = flowMeets(() => {
    lastPetal(blow);
    if (tech("sa_pb_step") > 1) {
      readyStep();
    }
    if (blow.foe && tech("sa_step") > 1) {
      openWound(blow.foe, 1, petalCap());
    }
  });
  return passed ?? breathMeets(blow, petalGlint());
}

function tick(dt: number): void {
  tickFocus(dt);
  tickFlow(dt);
  tickTaps(dt);
  tickWounds(dt, formRamp(), ascended("sa_asc_spring"));
  springBack(petalGlint());
  tickStance(petalGlint());
  unleashDraw(petalGlint(), TAPS);
  hoverStance();
  tickStill(dt);
}

export const PETALBLADE: HeroKit = {
  moves: PETAL_MOVES,
  own: (): PetalState => ({
    ...freshArts(),
    ...freshFocus(),
    ...freshWounds(),
    ...freshFlow(),
    ...freshStill(),
    ...freshTaps(),
    ...freshAirDraw(),
    ...freshLone(),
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
    return run ? glintViews(run.t, petalGlint()) : [];
  },
  pace: () => (stanceRun() && tech("sa_glint") > 1 ? 1 / PETAL_DRAW.slide : 1),
  gauge: () => focusGauge(),
};
