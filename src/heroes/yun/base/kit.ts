import { evade, pressHeavy, pressLight, spendBurst, start, tech } from "../../../combat";
import type { HeroKit } from "../../../types/kit";
import type { Button, MoveRun } from "../../../types/moves";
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
  tickArts,
} from "../shared/arts";
import { leapAll, recallAll } from "../shared/command";
import { freshGlide, GLIDE_FALL, type GlideState, glideStance, landGlide, tickGlide } from "../shared/glide";
import { freshGuard, type GuardState, guarding, type Ring, ringMeets, ringViews, tickRing } from "../shared/guard";
import { lessonLanded } from "../shared/lastLesson";
import { pressSageCore, releaseSageCore } from "../shared/sageCore";
import { PALM_MOVES, SWORD_HAND_MOVES } from "../shared/sageMoves";
import { heavyString, lightString, type Sends } from "../shared/sageStrings";
import { freshSwords, type SwordState, swordsIn } from "../shared/swords";
import { SAGE_MOVES } from "./moves";
import { rainOnFarthest } from "./rainOnSword";

type SageState = ArtsState & SwordState & GuardState & GlideState;

const SWORDS = 4;
const RING_RADIUS = 26;

const swordCap = (): number => SWORDS + (tech("yu_fifth") > 0 ? 1 : 0);
const held = (): number => swordsIn(swordCap());

const ring = (): Ring => ({
  swords: held(),
  radius: RING_RADIUS,
  quick: tech("yu_ring") > 0 ? 2 : 1,
  big: tech("yu_ring") > 1,
});

const sends = (): Sends => ({ ground: "send", air: "sendAir", presses: swordCap() });

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(lightString(sends(), held()));
    case "heavy":
      return pressHeavy(heavyString(sends(), held()));
    case "evade":
      return evade();
    case "core":
      return pressSageCore(held());
    case "skill":
      return start("rain");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function began(run: MoveRun): void {
  artsBegan(run);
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
  moves: { ...SWORD_HAND_MOVES, ...SAGE_MOVES, ...PALM_MOVES },
  own: (): SageState => ({ ...freshArts(), ...freshSwords(), ...freshGuard(), ...freshGlide() }),
  press,
  release: (button) => releaseSageCore(button),
  tick(dt) {
    tickArts(dt);
    tickGlide(dt, held());
    if (guarding()) {
      tickRing(dt, ring());
    }
  },
  began,
  against: artsGain,
  landed(hit) {
    artsLanded(hit);
    lessonLanded(hit);
  },
  felled: feedFromHeight,
  perfect: leaveRobe,
  meets: (blow) => (guarding() ? ringMeets(blow, ring()) : null) ?? pineMeets(blow),
  landedOnFloor() {
    landGlide();
    landStair();
  },
  views: () => (guarding() ? ringViews(ring()) : []),
  stands: glideStance,
  guise: () => (held() > 0 ? "" : "bare"),
  glide: () => GLIDE_FALL,
  gauge: () => ({ kind: "pips", label: "SWORDS", value: held(), max: swordCap(), lit: guarding() }),
};
