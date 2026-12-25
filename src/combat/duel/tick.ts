import type { Enemy } from "../../types/enemy";
import { mendFoe } from "./break";
import { tickPressure } from "./pressure";
import { tickTell } from "./tell";

export function tickDuel(e: Enemy, dt: number): void {
  tickPressure(e, dt);
  mendFoe(e, dt);
  tickTell(e, dt);
}
