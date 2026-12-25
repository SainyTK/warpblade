import type { GaugeView } from "../types/moves";
import { kit } from "./form";

let told: GaugeView | null = null;

/** the hero's gauge; a guest in a room shows what the host says, since the state behind it stays with the host */
export const heroGauge = (): GaugeView => told ?? kit().gauge();

export function tellGauge(view: GaugeView | null): void {
  told = view;
}
