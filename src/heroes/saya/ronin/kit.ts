import {
  ascended,
  evade,
  formRamp,
  ghost,
  heldDirection,
  own,
  refuseCore,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { PERFECT_DRAWS } from "../shared/drawMoves";
import {
  type AirDrawState,
  clearAirDraw,
  freeDraw,
  freshAirDraw,
  isPerfect,
  noteAirDraw,
  paidPerfect,
  pressDraw,
  startFreeDraw,
  type Taps,
  unleashDraw,
} from "../shared/draws";
import { type FocusState, freshFocus, giveFocus, spendFocus, tickFocus } from "../shared/focus";
import { focusGauge } from "../shared/focusGauge";
import { glintViews } from "../shared/glint";
import { bothWays, perfectReach } from "../shared/reach";
import { hoverStance, landStance, stanceRun, tickStance } from "../shared/stance";
import { freshTaps, type TapState, tickTaps } from "../shared/taps";
import type { Glint } from "../shared/timing";
import { anyWound, freshWounds, openWound, tickWounds, type WoundState } from "../shared/wounds";
import { type ChainState, chainDraw, chainFelled, chaining, freshChain, tickChain } from "./chain";
import { flashThrough, flashTo, foeAhead } from "./flashCut";
import { STORM_DRAW, STORM_MOVES } from "./moves";
import { boltAfterDraw, freshStorm, type StormState, takeStance, thunderDraw, tickStorm } from "./storm";

interface RoninState extends FocusState, WoundState, TapState, AirDrawState, ChainState, StormState {}

const TAPS: Taps = ["tap1", "tap2"];
const WOUND_CAP = 1;
const FLASH = { reach: 120, far: 180, power: 3.5 } as const;
const COUNTER_LATE = 0.05;
const SPARK_SHOCK = 0.3;
const THROUGH = 18;

export function stormGlint(): Glint {
  const { at, span } = STORM_DRAW.glint;
  return { at, span: tech("sa_glint") > 0 ? span * 1.5 : span };
}

function pressLight(): boolean {
  if (chaining() && chainDraw()) {
    return start("chainDraw", { face: hero.face });
  }
  return pressDraw(TAPS, () => thunderDraw() || freeDraw());
}

/** U flashes through the next foe ahead; it costs a Focus petal, and nothing inside a chain */
function pressFlash(): boolean {
  const state = own<RoninState>();
  if (!chaining() && !spendFocus()) {
    refuseCore();
    return true;
  }
  state.chainLeft = 0;
  const dir = heldDirection() || hero.face;
  const reach = tech("sa_rn_flash") > 0 ? FLASH.far : FLASH.reach;
  const foe = foeAhead(dir, reach);
  const blow = { power: FLASH.power, breaks: 1, kind: "core", move: "flash" } as const;
  const hits = foe ? flashThrough(foe, blow) : flashTo(hero.x + dir * reach, hero.y, blow);
  if (tech("sa_rn_flash") > 1) {
    for (const hit of hits) {
      openWound(hit.foe, 1, WOUND_CAP);
    }
  }
  return start("flash", { face: dir });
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
  if (run.id === "thunder") {
    takeStance();
  }
  if (PERFECT_DRAWS.has(run.id)) {
    boltAfterDraw(perfectReach(STORM_DRAW.perfect.reach));
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run || !PERFECT_DRAWS.has(run.id)) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  const far = perfectReach(x1);
  return { ...spec, box: [bothWays() ? -far : x0, y0, far, y1], around: bothWays() };
}

function sparkThrough(hit: Landed): void {
  const run = hero.run;
  if (hit.move !== "tap2" || run?.id !== "tap2" || run.n > 0 || tech("sa_rn_tap") < 2) {
    return;
  }
  run.n = 1;
  const [cx] = enemyCenter(hit.foe);
  const to = safeHeroDestination(cx + hero.face * THROUGH, hero.y);
  ghost(0.2);
  Object.assign(hero, { x: to.x, y: to.y });
}

function landed(hit: Landed): void {
  if (isPerfect(hit)) {
    openWound(hit.foe, 1, WOUND_CAP);
  }
  if (paidPerfect(hit)) {
    giveFocus();
  }
  if ((hit.move === "tap1" || hit.move === "tap2") && tech("sa_rn_tap") > 0) {
    hit.foe.shock = Math.max(hit.foe.shock, SPARK_SHOCK);
  }
  sparkThrough(hit);
}

function felled(hit: Landed): void {
  chainFelled(hit);
  if (hit.move === "thunder" && tech("sa_rn_thunder") > 1) {
    giveFocus();
  }
}

/** a gold blow that meets the glint is cut down where it stands */
function meets(blow: FoeBlow): BlowAnswer {
  if (ascended("sa_asc_eye") && chaining()) {
    return { kind: "stop" };
  }
  const run = stanceRun();
  const glint = stormGlint();
  if (!run || blow.red || run.t < glint.at || run.t > glint.at + glint.span + COUNTER_LATE) {
    return null;
  }
  giveFocus();
  startFreeDraw();
  return { kind: "counter", breaks: 2 };
}

function tick(dt: number): void {
  tickFocus(dt);
  tickTaps(dt);
  tickChain(dt);
  tickStorm(dt);
  tickWounds(dt, formRamp());
  tickStance(stormGlint());
  unleashDraw(stormGlint(), TAPS);
  hoverStance();
}

export const STORM_RONIN: HeroKit = {
  moves: STORM_MOVES,
  own: (): RoninState => ({
    ...freshFocus(),
    ...freshWounds(),
    ...freshTaps(),
    ...freshAirDraw(),
    ...freshChain(),
    ...freshStorm(),
  }),
  press,
  tick,
  began,
  ended: noteAirDraw,
  shape,
  landed,
  felled,
  meets,
  landedOnFloor() {
    clearAirDraw();
    landStance();
  },
  views() {
    const run = stanceRun();
    return run ? glintViews(run.t, stormGlint()) : [];
  },
  pace: () => (stanceRun() && tech("sa_glint") > 1 ? 1 / STORM_DRAW.slide : 1),
  gauge: () => focusGauge(chaining() || own<RoninState>().thunder > 0),
};
