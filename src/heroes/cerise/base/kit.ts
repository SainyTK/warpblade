import { spendBurst, start } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, MoveRun } from "../../../types/moves";
import { pressAirHeavy, swoopLands } from "../shared/air";
import { beatOpen } from "../shared/beat";
import {
  breakPhrase,
  type CommonState,
  commonBegan,
  commonEnded,
  commonLanded,
  commonShape,
  commonTick,
  freshCommon,
} from "../shared/common";
import { type DanceState, freshDance, passBegan, passEnded, perfectStep } from "../shared/dance";
import { lungeShape, pressLunge } from "../shared/lunge";
import { freshPress, lightPressedNow, type PressState } from "../shared/press";
import { choose, choosing, freshRiposte, type RiposteState, riposte } from "../shared/riposte";
import { pressStep } from "../shared/steps";
import { pressThrust } from "../shared/string";
import { freshTempo, type TempoState, tempoHaste, tempoHurt, tempoOf, tempoShape, tickTempo } from "../shared/tempo";
import { type FinaleState, finaleBeat, finaleOpen, freshFinale } from "./finale";
import { flourishCount } from "./flourish";
import { DUELIST_MOVES, DUELIST_TEMPO } from "./moves";
import { DUELIST_STEPS } from "./steps";

interface DuelistState extends TempoState, RiposteState, FinaleState, PressState, DanceState, CommonState {}

function press(button: Button): boolean {
  if (choosing() && choose(button)) {
    return true;
  }
  switch (button) {
    case "light":
      return pressThrust(DUELIST_STEPS, DUELIST_TEMPO);
    case "heavy":
      return hero.ground ? pressLunge() : pressAirHeavy();
    case "evade":
      return pressStep();
    case "core":
      return start("riposte");
    case "skill":
      return start("flourish");
    case "burst":
      return spendBurst() && start("finale");
  }
}

function tick(dt: number): void {
  tickTempo(dt);
  commonTick(dt);
  if (lightPressedNow() && hero.run?.id === "finale") {
    finaleBeat(hero.run);
  }
}

function began(run: MoveRun): void {
  if (run.id === "flourish") {
    run.n = flourishCount();
  }
  passBegan(run);
  commonBegan(run);
}

function ended(run: MoveRun): void {
  swoopLands(run);
  commonEnded(run);
  passEnded(run, DUELIST_TEMPO);
}

const shape = (spec: HitSpec, run: MoveRun | null): HitSpec => lungeShape(tempoShape(commonShape(spec, run), run), run);

function hurt(): void {
  tempoHurt();
  breakPhrase();
}

export const DUELIST: HeroKit = {
  moves: DUELIST_MOVES,
  own: (): DuelistState => ({
    ...freshTempo(),
    ...freshRiposte(),
    ...freshFinale(),
    ...freshPress(),
    ...freshDance(),
    ...freshCommon(),
  }),
  press,
  tick,
  began,
  ended,
  shape,
  landed: commonLanded,
  meets: (blow) => riposte(blow),
  hurt,
  perfect: () => perfectStep(DUELIST_TEMPO),
  haste: tempoHaste,
  gauge: () => ({
    kind: "pips",
    label: "TEMPO",
    value: tempoOf(),
    max: DUELIST_TEMPO,
    lit: beatOpen(hero.run) || finaleOpen(hero.run),
  }),
};
