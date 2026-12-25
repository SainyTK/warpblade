import type { Enemy } from "../../types/enemy";
import { mendFoe } from "./break";
import { tickPressure } from "./pressure";

export function tickDuel(e: Enemy, dt: number): void {
  tickPressure(e, dt);
  mendFoe(e, dt);
}
