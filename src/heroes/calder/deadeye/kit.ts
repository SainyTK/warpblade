import {
  ascended,
  downHeld,
  evade,
  heal,
  heldAhead,
  own,
  pressHeavy,
  pressLight,
  type StringSpec,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, Landed, MoveRun } from "../../../types/moves";
import { landWithRounds } from "../shared/fired";
import { gunnerBegan, gunnerLanded, gunnerShape } from "../shared/gunner";
import { riteRounds } from "../shared/rites";
import { freshRounds, loadRounds, type RoundState, roundCap, roundsLeft, takeRound } from "../shared/rounds";
import { blowSmoke, freshSmoke, type SmokeState, smokeAlpha, smoked, tickSmoke } from "../shared/smoke";
import { cashIn } from "./cashIn";
import { coinsUp, freshJuggle, holdBreath, type JuggleState, tossCoin } from "./coin";
import { crossMarks } from "./crossfire";
import { disarm } from "./disarm";
import { freshMarks, type MarkState, markedFoes, markFoe, markViews, tickMarks } from "./marks";
import { DEADEYE_MOVES } from "./moves";
import { type DrawState, freshDraw, longSight } from "./pistol";
import { bounce } from "./ricochet";

interface DeadeyeState extends RoundState, MarkState, DrawState, SmokeState, JuggleState {}

const LAST_CUT = "cut4";

const spec = (): StringSpec => {
  const heavy = roundsLeft() > 0 ? "crossed" : "whip";
  return {
    lights: ["cut1", "cut2", "cut3", "cut4"],
    enders: [heavy],
    heavy,
    airLights: ["air1", "air2"],
    airHeavy: heavy,
  };
};

const SLIDE_ROUNDS = 2;
const LONG_SLIDE = 3;
const NEAR_KILL = 70;
const PISTOL_HEAL = 0.022;

function pressCore(): boolean {
  if (roundsLeft() < 1) {
    return start("spin");
  }
  if (!hero.ground && downHeld()) {
    return start("drawDown");
  }
  return start(tech("ca_de_fan") > 0 ? "fan" : "draw");
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(spec());
    case "heavy":
      return pressHeavy(spec());
    case "evade":
      return evade(heldAhead() > 0 ? "evade" : "slideBack");
    case "core":
      return pressCore();
    case "skill":
      return start("coin");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function began(run: MoveRun): void {
  gunnerBegan(run);
  if (run.def.button === "evade") {
    loadRounds(tech("ca_de_slide") > 0 ? LONG_SLIDE : SLIDE_ROUNDS);
  }
  if (run.id === "execute") {
    riteRounds();
  }
  if (run.id === "crossed") {
    run.n = takeRound() ? 1 : 0;
  }
  if (run.id === "spin") {
    blowSmoke();
  }
}

function landed(hit: Landed): void {
  gunnerLanded(hit, LAST_CUT);
  if (hit.move === "crossed" && hit.kind === "heavy") {
    cashIn(hit);
    markFoe(hit.foe, crossMarks());
  }
}

function bounceOn(hit: Landed): void {
  const next = markedFoes()
    .filter((e) => e !== hit.foe)
    .sort((a, b) => Math.abs(a.x - hit.foe.x) - Math.abs(b.x - hit.foe.x))[0];
  if (!next) {
    return;
  }
  bounce(enemyCenter(hit.foe), next);
}

function felled(hit: Landed): void {
  loadRounds(tech("ca_de_dead") > 0 ? 2 : 1);
  if (hit.move === "pistol") {
    heal(PISTOL_HEAL);
  }
  if (tech("ca_de_dead") > 1) {
    for (const e of game.enemies) {
      if (e !== hit.foe && Math.abs(e.x - hit.foe.x) < NEAR_KILL) {
        markFoe(e);
      }
    }
  }
  if (ascended("ca_ricochet") && hit.move === "pistol") {
    bounceOn(hit);
  }
  if (hit.move === "ricochet" && tech("ca_de_coin") > 1) {
    tossCoin();
  }
  if (ascended("ca_gambler")) {
    tossCoin();
  }
}

export const DEADEYE: HeroKit = {
  moves: DEADEYE_MOVES,
  own: (): DeadeyeState => ({
    ...freshRounds(),
    ...freshMarks(),
    ...freshDraw(),
    ...freshSmoke(),
    ...freshJuggle(),
  }),
  press,
  tick(dt) {
    own<DrawState>().clock += dt;
    tickMarks(dt);
    tickSmoke(dt);
    if (ascended("ca_breath")) {
      holdBreath();
    }
  },
  began,
  shape: gunnerShape,
  against: longSight,
  landed,
  felled,
  meets: disarm,
  landedOnFloor: landWithRounds,
  hidden: smoked,
  alpha: smokeAlpha,
  perfect() {
    if (tech("ca_de_slide") > 1) {
      loadRounds(roundCap());
    }
  },
  views: markViews,
  gauge: () => ({ kind: "pips", label: "ROUNDS", value: roundsLeft(), max: roundCap(), lit: coinsUp() > 0 }),
};
