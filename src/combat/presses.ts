import { horizontalDirection, isHeld, peek, take, takeReleases } from "../game/input";
import { hero } from "../game/state";
import { sfx } from "../services/audio";
import type { Button } from "../types/moves";
import { startExecution } from "./execute";
import { kit } from "./form";
import { deny } from "./meters";
import { mayAct } from "./run";

const ORDER: readonly Button[] = ["evade", "burst", "core", "skill", "heavy", "light"];

export const heldDirection = (): number => Math.sign(horizontalDirection());

export const heldAhead = (): number => heldDirection() * hero.face;

export const downHeld = (): boolean => isHeld("down");

export const buttonHeld = (button: Button): boolean => isHeld(button);

export function refuseCore(): void {
  deny("core");
  sfx.denied();
}

export function readPresses(): void {
  for (const button of takeReleases()) {
    kit().release?.(button);
  }
  for (const button of ORDER) {
    if (!peek(button) || !mayAct(button)) {
      continue;
    }
    if (button === "heavy" && startExecution()) {
      take(button);
      return;
    }
    if (kit().press(button)) {
      take(button);
      return;
    }
  }
}
