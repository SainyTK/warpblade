import { ascended, breakFoe, deny, downHeld, giveBurst, heal, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { pressAirHeavy, swoopLands } from "../shared/air";
import { beatOpen } from "../shared/beat";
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
import { freshLastDuel, inLastDuel, type LastDuelState, lastDuelReady, tickLastDuel } from "./lastDuel";
import { CHAMPION_MOVES, CHAMPION_TEMPO, MEASURE } from "./moves";
import {
  againstRival,
  foeAhead,
  freshRival,
  nameRival,
  type RivalState,
  rivalOf,
  score,
  strikeOnlookers,
  tickRival,
} from "./rival";

interface ChampionState extends TempoState, RiposteState, RivalState, LastDuelState, DanceState {}

const FAR = { least: 40, twice: 160, thrice: 240 } as const;
const ARENA_SHARE = 0.5;
const HONOUR_HEAL = 0.07;
const LAST_MEASURE = "measure4On";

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
  const answer = riposte(blow, against);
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

const onBeat = (run: MoveRun | null): boolean => run?.def.button === "light" && run.id.endsWith("On");

function landedOnRival(hit: Landed): void {
  if (hit.kind === "light" || hit.kind === "heavy") {
    strikeOnlookers(hit);
  }
  const run = hero.run;
  if (hit.kind === "light" && onBeat(run) && hit.move === run?.id) {
    if (tech("ce_c_measure") > 0) {
      gainTempo(CHAMPION_TEMPO);
    }
    if (inLastDuel() || (run?.id === LAST_MEASURE && tech("ce_c_measure") > 1)) {
      score();
    }
  }
  if (hit.spec.tag === "lunge" && tech("ce_c_lunge") > 0) {
    breakFoe(hit.foe, 1);
  }
  if (hit.kind === "execute" && tech("ce_c_honor") > 0) {
    heal(HONOUR_HEAL);
  }
  if (hit.kind === "execute" && tech("ce_c_honor") > 1) {
    giveBurst(100);
  }
}

function landed(hit: Landed): void {
  if (hit.foe === rivalOf()) {
    landedOnRival(hit);
  }
}

function ended(run: MoveRun): void {
  swoopLands(run);
  passEnded(run, CHAMPION_TEMPO);
}

const shape = (spec: HitSpec, run: MoveRun | null): HitSpec => lungeShape(tempoShape(spec, run), run);

export const CRIMSON_CHAMPION: HeroKit = {
  moves: CHAMPION_MOVES,
  own: (): ChampionState => ({
    ...freshTempo(),
    ...freshRiposte(),
    ...freshRival(),
    ...freshLastDuel(),
    ...freshDance(),
  }),
  press,
  tick(dt) {
    tickTempo(dt);
    tickRival(dt);
    tickLastDuel(dt);
  },
  began: passBegan,
  ended,
  shape,
  against: againstRival,
  landed,
  meets,
  hurt: tempoHurt,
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
