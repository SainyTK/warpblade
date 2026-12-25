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

export function takeForm(id: FormId): void {
  wearForm(id);
  rise();
}

export function ascend(): void {
  rise();
}
