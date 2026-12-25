import type { Color } from "./color";
import type { InputAction } from "./input";

/** The actions that have a button on the touch controller. */
export type TouchButtonAction = Extract<InputAction, "light" | "jump" | "evade" | "heavy" | "skill" | "core" | "burst">;

/** One action button: what it does and where it sits around the attack button. */
export interface TouchButtonSpec {
  action: TouchButtonAction;
  /** the matching keyboard key */
  key: string;
  /** diameter in controller art pixels */
  size: number;
  /** direction from the attack button's center, degrees counterclockwise from the right */
  angle: number;
  /** distance from the attack button's center, controller art pixels */
  reach: number;
}


/** One way to push the stick, for the Controls screen. */
export interface StickDirectionSpec {
  direction: "side" | "up" | "down";
  label: string;
}

/** What the stick asks for after reading how far the thumb pushed it. */
export interface StickInput {
  /** -1 left, 1 right, 0 neither */
  dir: number;
  up: boolean;
  down: boolean;
}

/** How a button looks in one frame; the face is redrawn only when this changes. */
export interface ButtonLook {
  pressed: boolean;
  /** false when the action cannot happen now, for example without enough Energy */
  ready: boolean;
  /** the Burst button glows once the meter is full */
  lit: boolean;
  /** rim color as 0xRRGGBB */
  accent: number;
}

export interface IconArt {
  rows: readonly string[];
  colors: Readonly<Record<string, Color>>;
}
