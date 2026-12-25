import {
  ascended,
  downHeld,
  evade,
  formRamp,
  heal,
  heldAhead,
  own,
  pressHeavy,
  pressLight,
  type StringSpec,
  spendBurst,
  start,
  strikeFoe,
  tech,
} from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { riteRounds } from "../shared/rites";
import { freshRounds, loadRounds, type RoundState, roundCap, roundsLeft, takeRound } from "../shared/rounds";
import { bounce, coinsUp, tossCoin } from "./coin";
import { crossMarks } from "./crossfire";
import { freshMarks, type MarkState, markedFoes, markFoe, markViews, tickMarks } from "./marks";
import { DEADEYE_MOVES } from "./moves";
import { type DrawState, freshDraw, sinceShot } from "./pistol";

interface DeadeyeState extends RoundState, MarkState, DrawState {}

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
const DISARM = { after: 0.2, reach: 220 } as const;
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
  if (run.def.button === "evade") {
    loadRounds(tech("ca_de_slide") > 0 ? LONG_SLIDE : SLIDE_ROUNDS);
  }
  if (run.id === "execute") {
    riteRounds();
  }
  if (run.id === "crossed") {
    takeRound();
  }
}

function landed(hit: Landed): void {
  if (hit.move === "crossed" && hit.kind === "heavy") {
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
  bounce(enemyCenter(hit.foe), next, 1);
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
  if (ascended("ca_gambler")) {
    tossCoin();
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const foe = blow.foe;
  if (blow.red || !foe || sinceShot() > DISARM.after) {
    return null;
  }
  const ahead = (foe.x - hero.x) * hero.face;
  if (ahead < 0 || ahead > DISARM.reach) {
    return null;
  }
  const [x, y] = enemyCenter(foe);
  vfx({
    kind: "sparks",
    x,
    y,
    ramp: formRamp(),
    count: 9,
    face: -hero.face,
    angle: 40,
    spread: 120,
    speed: 160,
    life: 0.16,
    length: 3,
  });
  strikeFoe(foe, { power: 0.6, push: 60 }, { kind: "core", move: "disarm" });
  return { kind: "counter" };
}

export const DEADEYE: HeroKit = {
  moves: DEADEYE_MOVES,
  own: (): DeadeyeState => ({ ...freshRounds(), ...freshMarks(), ...freshDraw() }),
  press,
  tick(dt) {
    own<DrawState>().clock += dt;
    tickMarks(dt);
  },
  began,
  landed,
  felled,
  meets,
  perfect() {
    if (tech("ca_de_slide") > 1) {
      loadRounds(roundCap());
    }
  },
  views: markViews,
  gauge: () => ({ kind: "pips", label: "ROUNDS", value: roundsLeft(), max: roundCap(), lit: coinsUp() > 0 }),
};
