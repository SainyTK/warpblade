import type { TechniqueMove } from "../types/form";
import type { InputAction, MenuCommand } from "../types/input";
import type { Button } from "../types/moves";

export const KEYMAP: Record<string, InputAction> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
  ArrowDown: "down",
  KeyS: "down",
  KeyJ: "light",
  KeyK: "heavy",
  KeyL: "evade",
  ShiftLeft: "evade",
  ShiftRight: "evade",
  KeyU: "core",
  KeyI: "skill",
  KeyO: "burst",
  KeyM: "mute",
  Escape: "pause",
  KeyP: "pause",
  KeyF: "fullscreen",
};

export const BUTTON_ORDER: readonly Button[] = ["light", "heavy", "evade", "core", "skill", "burst"];

export const BUTTON_NAME: Readonly<Record<Button, string>> = {
  light: "Attack",
  heavy: "Heavy",
  evade: "Evade",
  core: "Core",
  skill: "Skill",
  burst: "Burst",
};

export const BUTTON_KEY: Readonly<Record<Button, string>> = {
  light: "J",
  heavy: "K",
  evade: "L",
  core: "U",
  skill: "I",
  burst: "O",
};

export const MOVE_TEXT: Readonly<Record<"left" | "right" | "jump" | "down", string>> = {
  left: "Walk left",
  right: "Walk right",
  jump: "Jump. Press again in the air to jump again",
  down: "Drop through a ledge. Changes some moves. Beside the full Warp crystal, release a Crystal Surge",
};

export const SYSTEM_TEXT: Readonly<Record<"mute" | "pause" | "fullscreen", string>> = {
  mute: "Sound on or off",
  pause: "Pause and open the menu",
  fullscreen: "Fullscreen on or off",
};

export const MENU_KEYMAP: Record<string, MenuCommand> = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  KeyJ: "select",
  Enter: "select",
  Space: "select",
  Escape: "back",
  KeyP: "back",
};
export const INPUT_BUFFER_STEPS = 18;
export const HOLD_STEPS = 30;

export const CARDS_AWAY_TEXT =
  "Put the cards away. They open again at the next level up that gives a pick, or when a big foe falls.";

export const TECHNIQUE_KEY: Readonly<Record<TechniqueMove, string>> = {
  ...BUTTON_KEY,
  air: "Air",
  jump: "W",
  all: "All",
};
