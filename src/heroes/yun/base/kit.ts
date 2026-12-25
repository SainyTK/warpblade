import {
  cutRun,
  downHeld,
  evade,
  heldDirection,
  pressHeavy,
  pressLight,
  refuseCore,
  type StringSpec,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, MoveRun } from "../../../types/moves";
import { leapAll, recallAll } from "../shared/command";
import { freshGlide, GLIDE_FALL, type GlideState, glideStance, landGlide, tickGlide } from "../shared/glide";
import { freshGuard, type GuardState, guarding, type Ring, ringMeets, ringViews, tickRing } from "../shared/guard";
import { lessonLanded } from "../shared/lastLesson";
import { PALM_MOVES, SWORD_HAND_MOVES } from "../shared/sageMoves";
import { callable, freshSwords, plantedSwords, type SwordState, swordsIn } from "../shared/swords";
import { SAGE_MOVES } from "./moves";
import { rainOnFarthest } from "./rainOnSword";

type SageState = SwordState & GuardState & GlideState;

const SWORDS = 4;
const TAP_SECONDS = 0.2;
const RING_RADIUS = 26;

const swordCap = (): number => SWORDS + (tech("yu_fifth") > 0 ? 1 : 0);
const held = (): number => swordsIn(swordCap());

const ring = (): Ring => ({
  swords: held(),
  radius: RING_RADIUS,
  quick: tech("yu_ring") > 0 ? 2 : 1,
  big: tech("yu_ring") > 1,
});

function lightString(): StringSpec {
  const armed = held() > 0;
  const send = downHeld() ? "plant" : "send";
  return {
    lights: armed ? Array.from({ length: swordCap() }, () => send) : ["palm1", "palm2"],
    enders: [callable().length ? "recall" : "palmBurst"],
    heavy: "palmBurst",
    airLights: armed ? Array.from({ length: swordCap() }, () => "sendAir") : ["airPalm", "airPalm"],
    airHeavy: "airSweep",
  };
}

function heavyString(): StringSpec {
  const out = callable().length > 0;
  const ground = out ? "recall" : held() > 0 ? "sweep" : "palmBurst";
  return { ...lightString(), enders: [ground], heavy: ground, airHeavy: out ? "recallAir" : "airSweep" };
}

function leap(): boolean {
  if (!plantedSwords().length) {
    return false;
  }
  const dir = heldDirection();
  return start(dir === 0 ? "leapDown" : "leap", { n: dir });
}

function pressCore(): boolean {
  if (held() > 0) {
    return start("guard");
  }
  if (leap()) {
    return true;
  }
  refuseCore();
  return true;
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(lightString());
    case "heavy":
      return pressHeavy(heavyString());
    case "evade":
      return evade();
    case "core":
      return pressCore();
    case "skill":
      return start("rain");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function release(button: Button): void {
  const run = hero.run;
  if (button !== "core" || run?.id !== "guard") {
    return;
  }
  const tapped = run.t < TAP_SECONDS;
  cutRun();
  hero.state = hero.ground ? "idle" : "air";
  if (tapped) {
    leap();
  }
}

function began(run: MoveRun): void {
  if (run.id === "recall" || run.id === "recallAir") {
    recallAll(run.fresh);
  }
  if (run.id === "leap" || run.id === "leapDown") {
    leapAll(run.n);
  }
  if (run.id === "rain") {
    rainOnFarthest();
  }
}

export const SWORD_SAGE: HeroKit = {
  moves: { ...SAGE_MOVES, ...PALM_MOVES, ...SWORD_HAND_MOVES },
  own: (): SageState => ({ ...freshSwords(), ...freshGuard(), ...freshGlide() }),
  press,
  release,
  tick(dt) {
    tickGlide(dt, held());
    if (guarding()) {
      tickRing(dt, ring());
    }
  },
  began,
  landed: lessonLanded,
  meets: (blow) => (guarding() ? ringMeets(blow, ring()) : null),
  landedOnFloor: landGlide,
  views: () => (guarding() ? ringViews(ring()) : []),
  stands: glideStance,
  glide: () => GLIDE_FALL,
  gauge: () => ({ kind: "pips", label: "SWORDS", value: held(), max: swordCap(), lit: guarding() }),
};
