import { ascended, downHeld, evade, formRamp, own, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { burstWounds } from "../shared/burstWounds";
import { drawId, PERFECT_DRAWS } from "../shared/drawMoves";
import { type FlowState, flowMeets, freshFlow, pressFlow, tickFlow } from "../shared/flow";
import { type FocusState, freshFocus, giveFocus, makeReady, spendFocus, takeReady, tickFocus } from "../shared/focus";
import { focusGauge } from "../shared/focusGauge";
import { glintViews } from "../shared/glint";
import { bothWays, perfectReach } from "../shared/reach";
import { beginStance, hoverStance, landStance, stanceGrade, stanceRun, tickStance } from "../shared/stance";
import { freshStill, pressStill, type StillState, stilled, tickStill } from "../shared/stillness";
import { freshTaps, type TapState, tapString, tickTaps } from "../shared/taps";
import type { Glint } from "../shared/timing";
import { anyWound, freshWounds, openWound, tickWounds, type WoundState } from "../shared/wounds";
import { QUICKDRAW_DRAW, QUICKDRAW_MOVES } from "./moves";
import { QUICKDRAW_BURST } from "./sheathe";

interface QuickdrawState extends FocusState, WoundState, FlowState, StillState, TapState {
  airDrawn: boolean;
}

const FREE = 1;
const PAID = 2;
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

function freeDraw(): boolean {
  return takeReady() || (downHeld() && spendFocus());
}

function pressLight(): boolean {
  if (freeDraw()) {
    return start(drawId("perfect", hero.ground), { n: FREE });
  }
  if (!hero.ground && own<QuickdrawState>().airDrawn) {
    return tapString("tap1", "tap2");
  }
  return beginStance();
}

function press(button: Button): boolean {
  if (stilled()) {
    return pressStill(button);
  }
  switch (button) {
    case "light":
      return pressLight();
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

function release(button: Button): void {
  const grade = button === "light" ? stanceGrade(quickdrawGlint()) : null;
  if (!grade) {
    return;
  }
  if (grade === "tap") {
    tapString("tap1", "tap2");
    return;
  }
  start(drawId(grade, hero.ground));
}

function began(run: MoveRun): void {
  if (PERFECT_DRAWS.has(run.id) && ascended("sa_asc_one")) {
    burstWounds(QUICKDRAW_BURST);
  }
}

function ended(run: MoveRun): void {
  if (run.id === "airDraw" || run.id === "airHasty" || run.id === "airTired") {
    own<QuickdrawState>().airDrawn = true;
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  if (PERFECT_DRAWS.has(run.id)) {
    const far = perfectReach(x1);
    return { ...spec, box: [bothWays() ? -far : x0, y0, far, y1], around: bothWays() };
  }
  if (run.id === "tap2" && tech("sa_scabbard") > 0) {
    return { ...spec, stun: KNOCKED_DOWN };
  }
  if (run.id === "ring" && tech("sa_ring") > 0) {
    const lift = tech("sa_ring") > 1 ? { launch: RING_LIFT } : {};
    return { ...spec, box: [x0 * RING_WIDE, y0, x1 * RING_WIDE, y1], ...lift };
  }
  return spec;
}

function landed(hit: Landed): void {
  const run = hero.run;
  if (hit.move && PERFECT_DRAWS.has(hit.move)) {
    openWound(hit.foe, 1, WOUND_CAP);
    if (run?.id === hit.move && run.n === 0) {
      run.n = PAID;
      giveFocus();
      if (ascended("sa_asc_line")) {
        makeReady();
      }
    }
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
  return flowMeets(() => {
    if (blow.foe && tech("sa_step") > 1) {
      openWound(blow.foe, 1, WOUND_CAP);
    }
  });
}

function tick(dt: number): void {
  tickFocus(dt);
  tickFlow(dt);
  tickTaps(dt);
  tickWounds(dt, formRamp());
  tickStance(quickdrawGlint());
  hoverStance();
  tickStill(dt);
}

export const QUICKDRAW: HeroKit = {
  moves: QUICKDRAW_MOVES,
  own: (): QuickdrawState => ({
    ...freshFocus(),
    ...freshWounds(),
    ...freshFlow(),
    ...freshStill(),
    ...freshTaps(),
    airDrawn: false,
  }),
  press,
  release,
  tick,
  began,
  ended,
  shape,
  landed,
  meets,
  landedOnFloor() {
    own<QuickdrawState>().airDrawn = false;
    landStance();
  },
  views() {
    const run = stanceRun();
    return run ? glintViews(run.t, quickdrawGlint()) : [];
  },
  pace: () => (stanceRun() && tech("sa_glint") > 1 ? 1 / QUICKDRAW_DRAW.slide : 1),
  gauge: () => focusGauge(),
};
