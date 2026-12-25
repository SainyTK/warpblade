import type { Button } from "./moves";

export type InputAction = "left" | "right" | "down" | "jump" | Button | "mute" | "pause" | "fullscreen";

/** what a key does inside the menu */
export type MenuCommand = "up" | "down" | "left" | "right" | "select" | "back";
