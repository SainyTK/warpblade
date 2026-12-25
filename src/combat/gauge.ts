import type { GaugeView } from "../types/moves";
import { kit } from "./form";

let told: GaugeView | null = null;

export const heroGauge = (): GaugeView => told ?? kit().gauge();

export function tellGauge(view: GaugeView | null): void {
  told = view;
}
