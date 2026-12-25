import { evade, own, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, MoveRun } from "../../../types/moves";
import { leapAll, plantAt, recallAll } from "../shared/command";
import type { FlyingSword, SwordCut } from "../shared/flyingSword";
import { freshGlide, GLIDE_FALL, type GlideState, glideStance, landGlide, tickGlide } from "../shared/glide";
import { freshGuard, type GuardState, guarding, type Ring, ringMeets, ringViews, tickRing } from "../shared/guard";
import { lessonLanded } from "../shared/lastLesson";
import { pressSageCore, releaseSageCore } from "../shared/sageCore";
import { PALM_MOVES, SWORD_HAND_MOVES } from "../shared/sageMoves";
import { heavyString, lightString, type Sends } from "../shared/sageStrings";
import { callable, freshSwords, type SwordState } from "../shared/swords";
import { immortalCap, immortalHeld } from "./cap";
import { heavenRain } from "./heavenRain";
import { IMMORTAL_MOVES } from "./moves";
import { freshRide, type RideState, rideFall, ridePace, rideStance, riding, tickRide } from "./ride";
import { twinsPerPress } from "./twinSend";

interface ImmortalState extends SwordState, GuardState, GlideState, RideState {
  circleLeft: number;
}

const RING_RADIUS = 52;
const LOW_WAIT = 0.12;
const TIDE_LAUNCH = -260;
const CIRCLE_SECONDS = 2;
const WIND_PLANTS = 2;

const circling = (): boolean => guarding() || own<ImmortalState>().circleLeft > 0;

const ring = (): Ring => ({
  swords: immortalHeld(),
  radius: RING_RADIUS,
  quick: tech("yu_ring") > 0 ? 2 : 1,
  big: tech("yu_ring") > 1,
});

const sends = (): Sends => ({
  ground: "twin",
  air: riding() ? "twinRide" : "twinAir",
  presses: Math.ceil(immortalCap() / twinsPerPress()),
});

function shapeRecall(whole: boolean): (cut: SwordCut) => SwordCut {
  return (cut) => ({
    ...cut,
    launch: tech("yu_im_tide") > 0 ? TIDE_LAUNCH : undefined,
    breaks: (cut.breaks ?? 0) * (whole && tech("yu_im_host") > 1 ? 2 : 1),
  });
}

function recall(run: MoveRun): void {
  const whole = immortalHeld() === 0 && callable().length >= immortalCap();
  const called = recallAll(run.fresh, {
    waitOf: (sword: FlyingSword) => (sword.high ? 0 : LOW_WAIT),
    shape: shapeRecall(whole),
  });
  if (called && tech("yu_im_tide") > 1) {
    own<ImmortalState>().circleLeft = CIRCLE_SECONDS;
  }
}

function riddenHeavy(): StringSpec {
  const spec = heavyString(sends(), immortalHeld());
  return riding() && spec.airHeavy === "recallAir" ? { ...spec, airHeavy: "recallRide" } : spec;
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(lightString(sends(), immortalHeld()));
    case "heavy":
      return pressHeavy(riddenHeavy());
    case "evade":
      return evade();
    case "core":
      return pressSageCore(immortalHeld(), riding() ? "guardRide" : "guard");
    case "skill":
      return start("heavenRain");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function began(run: MoveRun): void {
  if (run.id === "recall" || run.id === "recallAir" || run.id === "recallRide") {
    recall(run);
  }
  if (run.id === "leap" || run.id === "leapDown") {
    leapAll(run.n);
  }
  if (run.id === "heavenRain") {
    heavenRain();
  }
  if (run.id === "evade" && tech("yu_im_wind") > 0) {
    hero.jumps = 0;
  }
}

function perfect(): void {
  if (tech("yu_im_wind") < 2) {
    return;
  }
  const plants = Math.min(WIND_PLANTS, immortalHeld());
  for (let i = 0; i < plants; i++) {
    plantAt(hero.x - hero.face * (12 + i * 14), hero.y);
  }
}

function tick(dt: number): void {
  const state = own<ImmortalState>();
  state.circleLeft = Math.max(0, state.circleLeft - dt);
  tickRide(dt);
  tickGlide(dt, immortalHeld());
  if (circling()) {
    tickRing(dt, ring());
  }
}

const meets = (blow: FoeBlow): BlowAnswer => (circling() ? ringMeets(blow, ring()) : null);

export const SWORD_IMMORTAL: HeroKit = {
  moves: { ...SWORD_HAND_MOVES, ...IMMORTAL_MOVES, ...PALM_MOVES },
  own: (): ImmortalState => ({ ...freshSwords(), ...freshGuard(), ...freshGlide(), ...freshRide(), circleLeft: 0 }),
  press,
  release: releaseSageCore,
  tick,
  began,
  perfect,
  landed: lessonLanded,
  meets,
  landedOnFloor: landGlide,
  views: () => (circling() ? ringViews(ring()) : []),
  stands: () => rideStance() ?? glideStance(),
  pace: ridePace,
  glide: () => rideFall(GLIDE_FALL),
  gauge: () => ({ kind: "pips", label: "SWORDS", value: immortalHeld(), max: immortalCap(), lit: circling() }),
};
