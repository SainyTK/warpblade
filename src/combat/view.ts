import { BREATH, LEAP } from "../constants/walk";
import { stageWon } from "../game/adventure";
import { character, game, hero } from "../game/state";
import type { Step } from "../types/hero";
import type { FrameSpec } from "../types/moves";
import type { SpriteView } from "../types/stageView";
import { hex } from "../utils/color";
import { sheetId } from "../utils/forms";
import { clamp, lerp } from "../utils/math";
import { form, kit } from "./form";
import { heroObjects } from "./objects";

const RUN_FRAMES = 12;
const SPRING_SECONDS = 0.13;
const BLINKS_PER_SECOND = 14;
const BLINK_ALPHA = 0.45;
const HURT_FLASH_SECONDS = 0.12;
const HURT_COLOR = hex("#ff5a5a");
const LANDING_SQUASH = [1.06, 0.94] as const;

const spring = (since: number): number => 1 - clamp(since / SPRING_SECONDS) ** 0.6;

function currentFrame(frames: readonly FrameSpec[], t: number): FrameSpec {
  let current = frames[0];
  for (const f of frames) {
    if (f.at <= t) {
      current = f;
    }
  }
  return current;
}

type Body = Pick<SpriteView, "frame" | "instead" | "angle" | "scaleX" | "scaleY" | "breath"> & {
  dx: number;
  dy: number;
};

const standing = (frame: string, more: Partial<Body> = {}): Body => ({ frame, dx: 0, dy: 0, ...more });

function moveBody(): Body | null {
  const run = hero.run;
  if (!run) {
    return null;
  }
  const f = currentFrame(run.def.frames, run.t);
  const k = f.squash ? spring(run.t - f.at) : 0;
  return {
    frame: f.frame,
    angle: f.angle,
    scaleX: f.squash ? lerp(1, f.squash[0], k) : 1,
    scaleY: f.squash ? lerp(1, f.squash[1], k) : 1,
    dx: f.dx ?? 0,
    dy: f.dy ?? 0,
  };
}

const WIN_AFTER = 0.6;
const STEP_FRAMES: Partial<Record<Step, string>> = {
  turn: "turn",
  skid: "skid",
  land: "land",
};

const sinkAt = (seconds: number): number =>
  Math.round(((1 - Math.cos((seconds / BREATH.seconds) * Math.PI * 2)) / 2) * BREATH.sink);

function idleBody(): Body {
  return standing("idle1", { breath: { chest: sinkAt(game.t), head: sinkAt(game.t - BREATH.headLag) } });
}

function leapFrame(): number {
  if (hero.vy < LEAP.until[0]) {
    return hero.st < LEAP.launch ? 1 : 2;
  }
  return 2 + LEAP.until.filter((vy) => hero.vy >= vy).length;
}

function steppingBody(step: Step): Body {
  if (step === "leap") {
    return standing(`leap${leapFrame()}`);
  }
  if (step === "run") {
    return standing(`run${1 + Math.floor(hero.stride * RUN_FRAMES)}`);
  }
  if (step === "land") {
    const k = spring(hero.stepFor);
    return standing("land", { scaleX: lerp(1, LANDING_SQUASH[0], k), scaleY: lerp(1, LANDING_SQUASH[1], k) });
  }
  return standing(STEP_FRAMES[step] ?? step);
}

function freeBody(): Body {
  const stance = kit().stands?.();
  if (stance) {
    return standing(stance.frame, stance);
  }
  if (stageWon() && hero.ground && hero.st > WIN_AFTER) {
    return standing("win", { instead: "idle1" });
  }
  return hero.step === "still" || hero.step === "free" ? idleBody() : steppingBody(hero.step);
}

function inGuise(shape: Body): Body {
  const guise = kit().guise?.();
  if (!guise) {
    return shape;
  }
  const frame = `${guise}${shape.frame[0].toUpperCase()}${shape.frame.slice(1)}`;
  return { ...shape, frame, instead: shape.instead ?? shape.frame };
}

function body(): Body {
  if (hero.state === "dead") {
    return standing(hero.ground ? "down" : "hurt");
  }
  if (hero.state === "hurt") {
    return inGuise(standing("hurt"));
  }
  return moveBody() ?? inGuise(freeBody());
}

export function bodyView(): SpriteView {
  const { dx, dy, ...shape } = body();
  const struck = game.clock - hero.struckAt < HURT_FLASH_SECONDS;
  const sheltered = hero.inv > 0 && hero.state !== "dead" && !hero.run;
  const blink = sheltered && Math.floor(game.clock * BLINKS_PER_SECOND) % 2 === 0;
  return {
    sheet: sheetId(character, hero.form),
    ...shape,
    x: hero.x + dx * hero.face,
    y: hero.y + dy,
    face: hero.face,
    layer: "body",
    alpha: (blink ? BLINK_ALPHA : 1) * (kit().alpha?.() ?? 1),
    tint: struck ? HURT_COLOR : undefined,
    tintAmount: struck ? 0.7 : 0,
    rim: hero.opening > 0 ? form().look.ramp[1] : undefined,
  };
}

export function heroViews(): SpriteView[] {
  const own = kit().views?.() ?? [];
  const objects = heroObjects().flatMap((o) => o.views?.() ?? []);
  return [...objects, ...own, bodyView()];
}
