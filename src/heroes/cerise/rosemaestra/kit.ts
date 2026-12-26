import { ascended, own, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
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
import { choose, choosing, freshRiposte, type RiposteState, riposte } from "../shared/riposte";
import { pressStep } from "../shared/steps";
import { pressThrust } from "../shared/string";
import { freshTempo, type TempoState, tempoHaste, tempoHurt, tempoOf, tempoShape, tickTempo } from "../shared/tempo";
import { BLOOM_BEAT, type BloomLook, bloomFrom, bloomOldest, bloomRipe, startBloom } from "./bloom";
import { closeCadence, type DancesState, freshDances, turnCarousel } from "./dances";
import { MAESTRA_MOVES, MAESTRA_TEMPO, WALTZ } from "./moves";
import { freshGarden, type GardenState, gardenFeels } from "./oneGarden";
import { bouquetShare, freshRoses, plant, plantAround, type RoseState, roseViews, tickRoses } from "./roses";

interface MaestraState extends TempoState, RiposteState, RoseState, DanceState, CommonState, DancesState, GardenState {}

const BLOOM: BloomLook = { power: 1, every: BLOOM_BEAT, cap: MAESTRA_TEMPO };
const MET_REACH = 80;
const STEP_REACH = 50;
const TURN_WIDE = 1.4;
const TURN_PULL = 4;
const AIR_THRUSTS: ReadonlySet<string> = new Set(["air1", "air2"]);
const SWOOP_ROSES = { reach: 44, count: 2 } as const;
const ANSWER = { roses: 3, power: 2 } as const;

function pressHeavy(): boolean {
  const pressed = hero.ground ? pressLunge() : pressAirHeavy();
  if (pressed) {
    startBloom(BLOOM);
  }
  return pressed;
}

function press(button: Button): boolean {
  if (choosing() && choose(button)) {
    return true;
  }
  switch (button) {
    case "light":
      return pressThrust(WALTZ, MAESTRA_TEMPO);
    case "heavy":
      return pressHeavy();
    case "evade":
      return pressStep();
    case "core":
      return start("riposte");
    case "skill":
      return start("overture");
    case "burst":
      return spendBurst() && start("grandFinale");
  }
}

const onBeat = (run: MoveRun | null): boolean => run?.def.button === "light" && run.id.endsWith("On");

function answerWithRoses(hit: Landed): void {
  const rank = tech("ce_m_answer");
  if (rank === 0 || hit.foe !== own<MaestraState>().met) {
    return;
  }
  if (hit.move === "disarm") {
    plant(hit.foe, ANSWER.roses);
  }
  if (hit.move === "runThrough" && rank > 1) {
    bloomFrom(hit.foe, { ...BLOOM, power: ANSWER.power });
  }
}

function landed(hit: Landed): void {
  const run = hero.run;
  commonLanded(hit);
  answerWithRoses(hit);
  if (tech("ce_m_air") > 0 && hit.move === run?.id && AIR_THRUSTS.has(run.id)) {
    plant(hit.foe);
  }
  if (run && hit.kind === "light" && onBeat(run) && hit.move === run.id) {
    gardenFeels(hit, run);
    turnCarousel(run);
    plant(hit.foe);
    if (ascended("ce_symphony") && tempoOf() >= MAESTRA_TEMPO) {
      bloomOldest(BLOOM);
    }
  }
  if (hit.kind === "evade" && hit.move === "pass") {
    plant(hit.foe, tech("ce_m_petal") > 0 ? 2 : 1);
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const answer = riposte(blow);
  if (answer?.kind === "counter" && blow.foe) {
    plantAround(hero.x, MET_REACH);
  }
  return answer;
}

function began(run: MoveRun): void {
  passBegan(run);
  commonBegan(run);
  if (run.id === "step" && tech("ce_m_petal") > 1) {
    plantAround(hero.x, STEP_REACH);
  }
}

function ended(run: MoveRun): void {
  swoopLands(run);
  commonEnded(run);
  if (run.id === "swoop" && hero.ground && tech("ce_m_air") > 1) {
    plantAround(hero.x, SWOOP_ROSES.reach, SWOOP_ROSES.count);
  }
  passEnded(run, MAESTRA_TEMPO);
}

function turnShape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.id.startsWith("turn")) {
    return spec;
  }
  const [x0, y0, x1, y1] = spec.box;
  const wide: HitSpec = tech("ce_m_waltz") > 0 ? { ...spec, box: [x0 * TURN_WIDE, y0, x1 * TURN_WIDE, y1] } : spec;
  return run.id === "turnOn" && tech("ce_m_waltz") > 1 ? { ...wide, push: undefined, pull: TURN_PULL } : wide;
}

const shape = (spec: HitSpec, run: MoveRun | null): HitSpec =>
  lungeShape(turnShape(tempoShape(commonShape(spec, run), run), run), run);

function hurt(): void {
  tempoHurt();
  breakPhrase();
}

export const ROSE_MAESTRA: HeroKit = {
  moves: MAESTRA_MOVES,
  own: (): MaestraState => ({
    ...freshTempo(),
    ...freshRiposte(),
    ...freshRoses(),
    ...freshDance(),
    ...freshCommon(),
    ...freshDances(),
    ...freshGarden(),
  }),
  press,
  tick(dt) {
    tickTempo(dt);
    commonTick(dt);
    closeCadence();
    bloomRipe(BLOOM);
    tickRoses();
  },
  began,
  ended,
  shape,
  against: bouquetShare,
  landed,
  meets,
  hurt,
  perfect: () => perfectStep(MAESTRA_TEMPO),
  haste: tempoHaste,
  views: roseViews,
  gauge: () => ({
    kind: "pips",
    label: "TEMPO",
    value: tempoOf(),
    max: MAESTRA_TEMPO,
    lit: beatOpen(hero.run),
  }),
};
