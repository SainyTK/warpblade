import { cutRun, evade, own, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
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
import { type BladeMark, isBladeMark } from "../shared/blades";
import { FEEBLE_RUN, landBlade, shapeBlade, weaken } from "../shared/blows";
import { markBack } from "../shared/farSide";
import { freshMarks, type MarkState, mark, markViews, tickMarks } from "../shared/marks";
import { freshShadow, type ShadowState, shadowDance, shadowOut, shadowReady, tickShadow } from "../shared/shadow";
import { BASE_BLADES, BOTH_BLADES, PLAIN_FINISHERS } from "./blades";
import { FINISHERS } from "./finisherMoves";
import { flipCut, perfectFlip } from "./flip";
import { BASE_TOOLS, SHADOW_MOVES } from "./toolMoves";
import { freshWeave, pressWeave, type WeaveState } from "./weave";
import { AIR_STEPS, DAWN_STEPS, DUSK_STEPS } from "./weaveMoves";
import { bladesOut, freshWheel, tickWheel, type WheelState } from "./wheel";

interface TwinState extends ArtsState, BalanceState, MarkState, ShadowState, WeaveState, WheelState {}

const BOUNCE = -250;
const HOOK = { box: [8, -30, 110, -6], pull: 20 } as const;

function pressCore(): boolean {
  if (shadowOut()) {
    return start("swap");
  }
  return !shadowReady() || start("shadow");
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return !bladesOut() && pressWeave("dusk");
    case "heavy":
      return !bladesOut() && pressWeave("dawn");
    case "evade":
      return evade();
    case "core":
      return pressCore();
    case "skill":
      return start("wheel");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function markOf(move: string): BladeMark | null {
  if (BOTH_BLADES.has(move)) {
    return "both";
  }
  if (PLAIN_FINISHERS.has(move)) {
    return own<TwinState>().ender;
  }
  if (move === "dusk4" && tech("ve_hook") > 1) {
    return "both";
  }
  return BASE_BLADES[move] ?? null;
}

function began(run: MoveRun): void {
  weaken(run);
  artsBegan(run);
  if (run.id in FINISHERS) {
    shadowDance([{ def: run.def, mark: markOf(run.id) ?? "both" }]);
  }
}

function bounce(): void {
  hero.vy = BOUNCE;
  hero.ground = false;
  cutRun();
  hero.state = "air";
}

function landed(hit: Landed): void {
  artsLanded(hit);
  landWeave(hit);
  markBack(hit);
}

function landWeave(hit: Landed): void {
  const move = hit.move;
  if (!move) {
    return;
  }
  if ((move === "shadow" || move === "wheel") && isBladeMark(hit.spec.tag)) {
    landBlade(hit, hit.spec.tag);
    return;
  }
  if (move === "swap") {
    mark(hit.foe, "both");
    return;
  }
  const what = markOf(move);
  if (what) {
    landBlade(hit, what);
  }
  if (move === "airDawn" && hero.run?.id === move) {
    bounce();
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.def.hits?.includes(spec)) {
    return spec;
  }
  const blade = BASE_BLADES[run.id] ?? (run.id in FINISHERS ? own<TwinState>().ender : null);
  if (!blade) {
    return spec;
  }
  const reached = run.id === "dusk4" && tech("ve_hook") > 0 ? { ...spec, ...HOOK } : spec;
  return shapeBlade(reached, blade, run.n === FEEBLE_RUN, run.def.kind === "heavy");
}

function tick(dt: number): void {
  tickMarks(dt);
  tickShadow(dt);
  tickWheel(dt);
  tickHour(dt);
  if (hero.run) {
    flipCut(hero.run);
  }
}

export const TWIN_BLADE: HeroKit = {
  moves: { ...DUSK_STEPS, ...DAWN_STEPS, ...AIR_STEPS, ...FINISHERS, ...SHADOW_MOVES, ...BASE_TOOLS },
  own: (): TwinState => ({
    ...freshArts(),
    ...freshBalance(),
    ...freshMarks(),
    ...freshShadow(),
    ...freshWeave(),
    ...freshWheel(),
  }),
  press,
  tick,
  began,
  shape,
  landed,
  against: duelGain,
  perfect() {
    stealHour();
    perfectFlip();
  },
  landedOnFloor: landFromAir,
  haste: hourPace,
  views: markViews,
  guise: () => (bladesOut() ? "bare" : ""),
  stands: () => (own<TwinState>().caught > 0 ? { frame: "catch" } : null),
  gauge: () => balanceGauge(shadowOut()),
};
