import { ascended, deny, downHeld, own, spendBurst, start, tech } from "../../../combat";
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
import { lungeId, lungeShape, pressLunge } from "../shared/lunge";
import { choose, choosing, freshRiposte, type RiposteState, riposte } from "../shared/riposte";
import { pressStep } from "../shared/steps";
import { pressThrust } from "../shared/string";
import {
  freshTempo,
  gainTempo,
  type TempoState,
  tempoHaste,
  tempoHurt,
  tempoOf,
  tempoShape,
  tickTempo,
} from "../shared/tempo";
import { pressChallenge } from "./challenge";
import { daggerMeets } from "./dagger";
import { type DebtState, freshDebt, noteStriker, runUpDebt } from "./debt";
import { freshLastDuel, type LastDuelState, lastDuelReady, tickLastDuel } from "./lastDuel";
import { CHAMPION_MOVES, CHAMPION_TEMPO, MEASURE } from "./moves";
import { landedOnRival } from "./onRival";
import { freshQuarrel, type QuarrelState, tickQuarrel } from "./quarrel";
import { againstRival, foeAhead, freshRival, nameRival, type RivalState, rivalOf, score, tickRival } from "./rival";
import { freshUntouched, losePoise, type UntouchedState } from "./untouched";

interface ChampionState
  extends TempoState,
    RiposteState,
    RivalState,
    LastDuelState,
    DanceState,
    CommonState,
    DebtState,
    QuarrelState,
    UntouchedState {}

const FAR = { least: 40, twice: 160, thrice: 240 } as const;
const ARENA_SHARE = 0.5;

function lungeAtRival(): string {
  const rival = rivalOf();
  const ahead = rival ? (rival.x - hero.x) * hero.face : 0;
  const thrice = tech("ce_c_lunge") > 1;
  if (ahead > FAR.least && ahead < (thrice ? FAR.thrice : FAR.twice)) {
    return thrice ? "lungeFarther" : "lungeFar";
  }
  return lungeId();
}

function pressCore(): boolean {
  const foe = downHeld() || !rivalOf() ? foeAhead() : null;
  if (!foe || foe === rivalOf()) {
    return start("riposte");
  }
  if (!start("name")) {
    return false;
  }
  nameRival(foe);
  return true;
}

function pressBurst(): boolean {
  if (!lastDuelReady()) {
    deny("burst");
    return true;
  }
  return spendBurst() && start("lastDuel");
}

function press(button: Button): boolean {
  if (choosing() && choose(button)) {
    return true;
  }
  switch (button) {
    case "light":
      return pressThrust(MEASURE, CHAMPION_TEMPO);
    case "heavy":
      return hero.ground ? pressLunge(lungeAtRival()) : pressAirHeavy();
    case "evade":
      return pressStep();
    case "core":
      return pressCore();
    case "skill":
      return pressChallenge();
    case "burst":
      return pressBurst();
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const rival = rivalOf();
  const against = rival !== null && blow.foe === rival;
  const answer = riposte(blow, against) ?? daggerMeets(blow);
  noteStriker(blow);
  if (answer?.kind === "counter" && against) {
    score();
    if (tech("ce_c_point") > 0) {
      gainTempo(CHAMPION_TEMPO);
    }
  }
  if (!answer && rival && !against && ascended("ce_arena")) {
    return { kind: "soak", share: ARENA_SHARE };
  }
  return answer;
}

function landed(hit: Landed): void {
  commonLanded(hit);
  if (hit.foe === own<ChampionState>().rival) {
    landedOnRival(hit);
  }
}

function hurt(damage: number): void {
  tempoHurt();
  breakPhrase();
  runUpDebt(damage);
  losePoise();
}

function ended(run: MoveRun): void {
  swoopLands(run);
  commonEnded(run);
  passEnded(run, CHAMPION_TEMPO);
}

const shape = (spec: HitSpec, run: MoveRun | null): HitSpec => lungeShape(tempoShape(commonShape(spec, run), run), run);

export const CRIMSON_CHAMPION: HeroKit = {
  moves: CHAMPION_MOVES,
  own: (): ChampionState => ({
    ...freshTempo(),
    ...freshRiposte(),
    ...freshRival(),
    ...freshLastDuel(),
    ...freshDance(),
    ...freshCommon(),
    ...freshDebt(),
    ...freshQuarrel(),
    ...freshUntouched(),
  }),
  press,
  tick(dt) {
    tickTempo(dt);
    commonTick(dt);
    tickQuarrel(dt);
    tickRival(dt);
    tickLastDuel(dt);
  },
  began(run) {
    passBegan(run);
    commonBegan(run);
  },
  ended,
  shape,
  against: againstRival,
  landed,
  meets,
  hurt,
  perfect: () => perfectStep(CHAMPION_TEMPO),
  haste: tempoHaste,
  gauge: () => ({
    kind: "pips",
    label: "TEMPO",
    value: tempoOf(),
    max: CHAMPION_TEMPO,
    lit: beatOpen(hero.run),
  }),
};
