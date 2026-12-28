import { RES } from "../constants/stage";
import { FLIGHT, STEP_SECONDS, STEP_SPEEDS, STRIDE_FROM, WALK } from "../constants/walk";
import { character, hero } from "../game/state";
import STRIDES from "../heroes/strides.json";
import type { Step } from "../types/hero";
import type { MoveDef } from "../types/moves";
import { sheetId } from "../utils/forms";
import { kit } from "./form";
import { heldDirection } from "./presses";

const DEFAULT_STRIDE = 150;
const NEXT: Partial<Record<Step, Step>> = {
  start: "run",
  skid: "settle",
  settle: "still",
  turn: "pivot",
  pivot: "run",
  touch: "land",
  land: "rebound",
  rebound: "still",
  recoverLow: "still",
  recoverHigh: "still",
};
const COMMITTED: ReadonlySet<Step> = new Set(["start", "turn", "pivot"]);

const strides: Readonly<Record<string, number>> = STRIDES;

const strideLength = (): number => {
  const sheet = sheetId(character, hero.form);
  return (strides[`${sheet}/${kit().guise?.() ?? ""}`] ?? strides[`${sheet}/`] ?? DEFAULT_STRIDE) / RES;
};

const airTime = (): number => {
  const faster = Math.max(1, Math.abs(hero.vx) / WALK.run);
  return 1 + (faster ** FLIGHT.growth - 1) / FLIGHT.share;
};

const strideShare = (travelled: number): number => {
  const flying = hero.stride % 0.5 >= FLIGHT.from;
  return travelled / strideLength() / (flying ? airTime() : 1);
};

const lasts = (step: Step): number => (STEP_SECONDS as Partial<Record<Step, number>>)[step] ?? 0;

function movingStep(dir: number): Step {
  const { step } = hero;
  if (step !== "pivot" && Math.sign(hero.vx) === -dir && Math.abs(hero.vx) > STEP_SPEEDS.turning) {
    return "turn";
  }
  if (step === "run" || step === "leap") {
    return "run";
  }
  return COMMITTED.has(step) ? step : "start";
}

function restingStep(): Step {
  const { step } = hero;
  if (step === "leap") {
    return hero.state === "land" ? "touch" : "rebound";
  }
  if (step === "run") {
    return Math.abs(hero.vx) > STEP_SPEEDS.sliding ? "skid" : "settle";
  }
  if (COMMITTED.has(step)) {
    return "settle";
  }
  if (step === "free") {
    return Math.abs(hero.vx) > STEP_SPEEDS.sliding ? "skid" : "still";
  }
  return step;
}

function wantedStep(): Step {
  if (hero.run || hero.state === "hurt" || hero.state === "dead") {
    return "free";
  }
  if (!hero.ground) {
    return "leap";
  }
  const dir = heldDirection();
  const going = Math.abs(hero.vx) > STEP_SPEEDS.moving || COMMITTED.has(hero.step);
  return dir && going ? movingStep(dir) : restingStep();
}

function take(step: Step): void {
  if (step === "run" && hero.step !== "run") {
    hero.stride = hero.step === "leap" ? STRIDE_FROM.contact : STRIDE_FROM.push;
  }
  hero.step = step;
  hero.stepFor = 0;
}

export function followThrough(def: MoveDef): void {
  if (!hero.ground || !def.hits?.length || kit().guise?.()) {
    return;
  }
  take(def.hits.some((hit) => (hit.launch ?? 0) > 0) ? "recoverHigh" : "recoverLow");
}

export function stepFeet(dt: number, travelled: number): void {
  hero.stepFor += dt;
  const wanted = wantedStep();
  if (wanted !== hero.step) {
    take(wanted);
  } else if (NEXT[wanted] && hero.stepFor >= lasts(wanted)) {
    take(NEXT[wanted] as Step);
  }
  if (hero.step === "run") {
    hero.stride = (((hero.stride + strideShare(travelled)) % 1) + 1) % 1;
  }
}
