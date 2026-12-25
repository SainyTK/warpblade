import { ascended, evade, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { freshGlide, GLIDE_FALL, type GlideState, glideStance, landGlide, tickGlide } from "../shared/glide";
import { lessonLanded } from "../shared/lastLesson";
import { type CrashState, crashChain, freshCrash, throwFoe, tickCrash } from "./crash";
import { MIRROR_MOVES, PULLS, PUSHES } from "./moves";
import { redirecting, turnBlow } from "./redirect";
import { mirrorRing } from "./ring";
import { inStillWater, stillWater } from "./stillWater";

type MirrorState = CrashState & GlideState;

const STRING: StringSpec = {
  lights: ["push1", "push2", "push3"],
  enders: ["gather", "gather", "sunder"],
  heavy: "pull",
  airLights: ["airPush", "airPush"],
  airHeavy: "airPull",
};

const FAR = 1.5;
const RING_SWORDS = 2;

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade();
    case "core":
      return start("redirect");
    case "skill":
      return start("stillWater");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function turns(blow: FoeBlow): boolean {
  if (blow.red && !ascended("yu_taiji")) {
    return false;
  }
  if (redirecting()) {
    return true;
  }
  return inStillWater() && (blow.shot || blow.foe?.rank === "minion");
}

function meets(blow: FoeBlow): BlowAnswer {
  if (!turns(blow)) {
    return null;
  }
  turnBlow(blow, redirecting());
  return { kind: "counter", breaks: 1, stagger: 0.8 };
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run) {
    return spec;
  }
  if (PUSHES.has(run.id) && spec.push && tech("yu_mi_white") > 0) {
    return { ...spec, push: spec.push * FAR };
  }
  if (PULLS.has(run.id) && tech("yu_mi_black") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * FAR, y0, x1 * FAR, y1] };
  }
  return spec;
}

function landed(hit: Landed): void {
  lessonLanded(hit);
  if (!hit.move || hit.killed) {
    return;
  }
  if (PUSHES.has(hit.move)) {
    throwFoe(hit.foe, Math.sign(hit.foe.x - hero.x));
  }
  if (PULLS.has(hit.move) && tech("yu_mi_black") > 1) {
    throwFoe(hit.foe, Math.sign(hero.x - hit.foe.x));
  }
}

function began(run: MoveRun): void {
  if (run.id === "stillWater") {
    stillWater();
  }
}

export const MIRROR_SAGE: HeroKit = {
  moves: MIRROR_MOVES,
  own: (): MirrorState => ({ ...freshCrash(), ...freshGlide() }),
  press,
  tick(dt) {
    tickCrash(dt);
    tickGlide(dt, RING_SWORDS);
  },
  began,
  shape,
  landed,
  meets,
  perfect(blow) {
    if (tech("yu_mi_step") > 1) {
      turnBlow(blow, false);
    }
  },
  landedOnFloor: landGlide,
  views: mirrorRing,
  stands: glideStance,
  glide: () => GLIDE_FALL,
  gauge: () => ({ kind: "pips", label: "CRASH", value: crashChain(), max: 5, lit: redirecting() }),
};
