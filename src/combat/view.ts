import { WALK } from "../constants/walk";
import { stageWon } from "../game/adventure";
import { character, game, hero } from "../game/state";
import type { FrameSpec } from "../types/moves";
import type { SpriteView } from "../types/stageView";
import { hex } from "../utils/color";
import { sheetId } from "../utils/forms";
import { clamp, lerp } from "../utils/math";
import { form, kit } from "./form";
import { heroObjects } from "./objects";
import { heldDirection } from "./presses";

const RUN_FRAMES = 8;
const BREATH_SECONDS = 1.1;
const SPRING_SECONDS = 0.13;
const LEAN_AT_FULL_RUN = 3;
const BLINKS_PER_SECOND = 14;
const BLINK_ALPHA = 0.45;
const HURT_FLASH_SECONDS = 0.12;
const HURT_COLOR = hex("#ff5a5a");
const LANDING_SQUASH = [1.12, 0.88] as const;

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

type Body = Pick<SpriteView, "frame" | "instead" | "angle" | "scaleX" | "scaleY"> & { dx: number; dy: number };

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

const SKID_SPEED = 26;
const WIN_AFTER = 0.6;

/** stopping or turning at speed: the feet brake before the body follows */
function brakeBody(): Body | null {
  const dir = heldDirection();
  if (hero.ground && dir !== 0 && Math.sign(hero.vx) === -dir && Math.abs(hero.vx) > SKID_SPEED) {
    return standing("turn", { instead: "run2" });
  }
  if (hero.ground && dir === 0 && Math.abs(hero.vx) > SKID_SPEED) {
    return standing("skid", { instead: "run2" });
  }
  return null;
}

function runBody(): Body {
  const at = (((hero.strideAt / WALK.strideLength) % 1) + 1) % 1;
  return standing(`run${1 + Math.floor(at * RUN_FRAMES)}`, { angle: 0 });
}

function idleBody(): Body {
  const breath = Math.sin((game.t / BREATH_SECONDS) * Math.PI);
  return standing(breath > 0.15 ? "idle2" : "idle1", { scaleY: 1 + breath * 0.008 });
}

function freeBody(): Body {
  const stance = kit().stands?.();
  if (stance) {
    return standing(stance.frame, stance);
  }
  if (stageWon() && hero.ground && hero.st > WIN_AFTER) {
    return standing("win", { instead: "idle1" });
  }
  const braking = brakeBody();
  if (braking) {
    return braking;
  }
  if (hero.state === "run") {
    return runBody();
  }
  if (hero.state === "air") {
    const lean = (hero.vx / WALK.run) * LEAN_AT_FULL_RUN * hero.face;
    return standing(hero.vy < 0 ? "rise" : "fall", { angle: -lean });
  }
  if (hero.state === "land") {
    const k = spring(hero.st);
    return standing("land", { scaleX: lerp(1, LANDING_SQUASH[0], k), scaleY: lerp(1, LANDING_SQUASH[1], k) });
  }
  return idleBody();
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

/** the hero's own body as the stage draws it now */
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

/** every sprite of the hero in play: what the kit and its objects add, then the body */
export function heroViews(): SpriteView[] {
  const own = kit().views?.() ?? [];
  const objects = heroObjects().flatMap((o) => o.views?.() ?? []);
  return [...objects, ...own, bodyView()];
}
