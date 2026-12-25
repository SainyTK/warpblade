import { hero } from "../game/state";
import type { FormId } from "../types/heroSheet";
import { wearForm } from "./form";
import { CLASS_UP } from "./risen";
import { startMove } from "./run";

const SHELTER = 1.6;

function rise(): void {
  hero.inv = Math.max(hero.inv, SHELTER);
  startMove("classUp", CLASS_UP);
}

/** take up a class in the middle of a fight, with the blast that goes with it */
export function takeForm(id: FormId): void {
  wearForm(id);
  rise();
}

/** an ascension taken: the same blast, in the class's own colours */
export function ascend(): void {
  rise();
}
