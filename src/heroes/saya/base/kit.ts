import { evade, formRamp, spendBurst, start, tech } from "../../../combat";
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
  freshAirDraw,
  isPerfect,
  noteAirDraw,
  paidPerfect,
  pressDraw,
  type Taps,
  unleashDraw,
} from "../shared/draws";
import { type FlowState, flowMeets, freshFlow, pressFlow, tickFlow } from "../shared/flow";
import { type FocusState, freshFocus, giveFocus, tickFocus } from "../shared/focus";
import { focusGauge } from "../shared/focusGauge";
import { glintViews } from "../shared/glint";
import { shapePerfect } from "../shared/reach";
import { hoverStance, landStance, stanceRun, tickStance } from "../shared/stance";
import { freshStill, pressStill, type StillState, stilled, tickStill } from "../shared/stillness";
import { freshTaps, type TapState, tickTaps } from "../shared/taps";
import type { Glint } from "../shared/timing";
import { anyWound, freshWounds, openWound, tickWounds, type WoundState } from "../shared/wounds";
import { QUICKDRAW_DRAW, QUICKDRAW_MOVES } from "./moves";

interface QuickdrawState extends ArtsState, FocusState, WoundState, FlowState, StillState, TapState, AirDrawState {}

const TAPS: Taps = ["tap1", "tap2"];
const WOUND_CAP = 1;
const STEP_EVERY = { plain: 0.8, quick: 0.4 } as const;
const KNOCKED_DOWN = 0.7;
const TAP_TURNS_ASIDE = 0.12;
const RING_WIDE = 1.5;
const RING_LIFT = -260;

export function quickdrawGlint(): Glint {
  const { at, span } = QUICKDRAW_DRAW.glint;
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
      return start(anyWound() ? (tech("sa_sheathe") > 0 ? "quickSheathe" : "sheathe") : "chop");
    case "evade":
      return evade();
    case "core":
      return pressFlow(tech("sa_step") > 0 ? STEP_EVERY.quick : STEP_EVERY.plain);
    case "skill":
      return start("ring");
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
  if (run.id === "tap2" && tech("sa_scabbard") > 0) {
    return { ...spec, stun: KNOCKED_DOWN };
  }
  if (run.id === "ring" && tech("sa_ring") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    const lift = tech("sa_ring") > 1 ? { launch: RING_LIFT } : {};
    return { ...spec, box: [x0 * RING_WIDE, y0, x1 * RING_WIDE, y1], ...lift };
  }
  return spec;
}

function landed(hit: Landed): void {
  endQuietly(hit, WOUND_CAP);
  if (isPerfect(hit)) {
    openWound(hit.foe, 1, WOUND_CAP);
  }
  if (paidPerfect(hit)) {
    giveFocus();
  }
  if (hit.move === "ring") {
    openWound(hit.foe, 1, WOUND_CAP);
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const run = hero.run;
  const tapping = run?.id === "tap1" || run?.id === "tap2";
  if (tapping && run && run.t < TAP_TURNS_ASIDE && !blow.red && tech("sa_scabbard") > 1) {
    return { kind: "counter", breaks: 1 };
  }
  const passed = flowMeets(() => {
    if (blow.foe && tech("sa_step") > 1) {
      openWound(blow.foe, 1, WOUND_CAP);
    }
  });
  return passed ?? breathMeets(blow, quickdrawGlint());
}

function tick(dt: number): void {
  tickFocus(dt);
  tickFlow(dt);
  tickTaps(dt);
  tickWounds(dt, formRamp());
  springBack(quickdrawGlint());
  tickStance(quickdrawGlint());
  unleashDraw(quickdrawGlint(), TAPS);
  hoverStance();
  tickStill(dt);
}

export const QUICKDRAW: HeroKit = {
  moves: QUICKDRAW_MOVES,
  own: (): QuickdrawState => ({
    ...freshArts(),
    ...freshFocus(),
    ...freshWounds(),
    ...freshFlow(),
    ...freshStill(),
    ...freshTaps(),
    ...freshAirDraw(),
  }),
  press,
  tick,
  began: artsBegan,
  ended(run) {
    artsEnded(run);
    noteAirDraw(run);
  },
  perfect: readyAfterDodge,
  shape,
  landed,
  meets,
  landedOnFloor() {
    clearAirDraw();
    lowerMoon();
    landStance();
  },
  views() {
    const run = stanceRun();
    return run ? glintViews(run.t, quickdrawGlint()) : [];
  },
  pace: () => (stanceRun() && tech("sa_glint") > 1 ? 1 / QUICKDRAW_DRAW.slide : 1),
  gauge: () => focusGauge(),
};
