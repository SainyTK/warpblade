import { ascended, evade, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import {
  type ArtsState,
  artsBegan,
  artsGain,
  artsLanded,
  feedFromHeight,
  freshArts,
  landStair,
  leaveRobe,
  pineMeets,
  STAIR_MOVE,
  tickArts,
} from "../shared/arts";
import { freshGlide, GLIDE_FALL, type GlideState, glideStance, landGlide, tickGlide } from "../shared/glide";
import { lessonLanded } from "../shared/lastLesson";
import { CHAIN_MOST, type CrashState, crashChain, freshCrash, throwFoe, tickCrash } from "./crash";
import { breakFull, spendCrashes } from "./fullCircle";
import { holdMirror, lowerMirror, mirrorHeld } from "./longMirror";
import { MIRROR_MOVES, PULLS, PUSHES } from "./moves";
import { freshMountain, type MountainState, mountainGain, noteHand, wearMountain } from "./movingMountain";
import { redirecting, turnBlow } from "./redirect";
import { freshRipple, type RippleState, readyRipples, ripple } from "./secondRipple";
import { inStillWater, stillWater } from "./stillWater";
import { liftUp, splash } from "./waterfall";
import { freshWhirl, tickWhirl, type WhirlState } from "./whirlpool";

type MirrorState = ArtsState & CrashState & GlideState & MountainState & RippleState & WhirlState;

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
    return pineMeets(blow);
  }
  const met = redirecting();
  turnBlow(blow, met && !mirrorHeld());
  if (met) {
    readyRipples();
  }
  return { kind: "counter" };
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  noteHand(spec, run);
  if (!run) {
    return spec;
  }
  const reached = shapeReach(spec, run);
  return run.def.hits?.includes(spec) ? breakFull(liftUp(reached, run.id), run) : reached;
}

function shapeReach(spec: HitSpec, run: MoveRun): HitSpec {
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
  artsLanded(hit);
  lessonLanded(hit);
  wearMountain(hit);
  splash(hit);
  if (!hit.move || hit.killed) {
    return;
  }
  if (PUSHES.has(hit.move) || hit.move === STAIR_MOVE) {
    throwFoe(hit.foe, Math.sign(hit.foe.x - hero.x));
  }
  if (PULLS.has(hit.move) && tech("yu_mi_black") > 1) {
    throwFoe(hit.foe, Math.sign(hero.x - hit.foe.x));
  }
}

function began(run: MoveRun): void {
  artsBegan(run);
  spendCrashes(run);
  ripple(run);
  if (run.id === "stillWater") {
    stillWater();
  }
}

export const MIRROR_SAGE: HeroKit = {
  moves: MIRROR_MOVES,
  own: (): MirrorState => ({
    ...freshArts(),
    ...freshCrash(),
    ...freshGlide(),
    ...freshMountain(),
    ...freshRipple(),
    ...freshWhirl(),
  }),
  press,
  release: lowerMirror,
  tick(dt) {
    tickArts(dt);
    tickWhirl(dt);
    holdMirror(dt);
    tickCrash(dt);
    tickGlide(dt, RING_SWORDS);
  },
  began,
  shape,
  against: (foe) => artsGain() * mountainGain(foe),
  landed,
  felled: feedFromHeight,
  meets,
  perfect(blow) {
    leaveRobe();
    if (tech("yu_mi_step") > 1) {
      turnBlow(blow, false);
    }
  },
  landedOnFloor() {
    landGlide();
    landStair();
  },
  stands: glideStance,
  glide: () => GLIDE_FALL,
  gauge: () => ({ kind: "pips", label: "CRASH", value: crashChain(), max: CHAIN_MOST, lit: redirecting() }),
};
