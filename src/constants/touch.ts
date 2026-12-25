import type { StickDirectionSpec, TouchButtonAction, TouchButtonSpec } from "../types/touch";

/**
 * The touch controller layout, the one source the controller and the Controls screen both read.
 * Sizes and distances are in controller art pixels: whole CSS pixels per art pixel, picked from the screen's short side.
 */
export const TOUCH_SCALE = { min: 3, max: 4, shortSidePerPixel: 120 } as const;

export const TOUCH_BUTTONS: readonly TouchButtonSpec[] = [
  { action: "light", key: "J", size: 24, angle: 0, reach: 0 },
  { action: "jump", key: "W", size: 17, angle: 190, reach: 30 },
  { action: "evade", key: "L", size: 17, angle: 150, reach: 30 },
  { action: "heavy", key: "K", size: 17, angle: 110, reach: 30 },
  { action: "skill", key: "I", size: 17, angle: 70, reach: 30 },
  { action: "core", key: "U", size: 19, angle: 129, reach: 54 },
  { action: "burst", key: "O", size: 17, angle: 80, reach: 54 },
];

export const TOUCH_ACCENT: Readonly<Record<TouchButtonAction, number>> = {
  light: 0xe8e6f6,
  jump: 0xe8e6f6,
  evade: 0xb4a8ff,
  heavy: 0xffc86a,
  skill: 0x7af0b0,
  core: 0xffffff,
  burst: 0xff7ae0,
};

export const JUMP_TEXT = "Jump. Hold the stick down to drop through a ledge";

/** where the attack button's center sits, art pixels in from the bottom right corner of the safe area */
export const CLUSTER_ANCHOR = { right: 22, bottom: 20 } as const;

/**
 * The floating stick on the left: it appears where the thumb lands and follows it when pushed past its reach.
 * Thresholds are parts of the reach; each turns off a little below where it turns on, so a resting thumb does not flicker.
 */
export const STICK = {
  base: 34,
  knob: 14,
  reach: 13,
  /** the center of the faded stick shown before the first touch, art pixels in from the bottom left of the safe area */
  rest: { left: 28, bottom: 27 },
  deadzone: 0.28,
  vertical: { on: 0.55, off: 0.4 },
  /** up and down need the push to be at least this steep: vertical over horizontal */
  steep: 0.7,
} as const;

export const STICK_DIRECTIONS: readonly StickDirectionSpec[] = [
  { direction: "side", label: "Walk" },
  { direction: "up", label: "Jump" },
  { direction: "down", label: "With Jump, drop through a ledge" },
];

/** the top part of the screen takes no touches, so the HUD and any buttons there stay reachable */
export const TOUCH_ZONE_TOP = 0.16;

/** vibration lengths in milliseconds */
export const HAPTIC_MS = { press: 8, slide: 5 } as const;
