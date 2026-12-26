import { ADDED_RATES } from "../constants/armory";
import type { RunRates } from "../types/armory";

const ADDED: ReadonlySet<string> = new Set(ADDED_RATES);

export function withRates(rates: RunRates, more: Partial<RunRates> | undefined): RunRates {
  const out = { ...rates };
  for (const [key, value] of Object.entries(more ?? {}) as [keyof RunRates, number][]) {
    out[key] = ADDED.has(key) ? out[key] + value : out[key] * value;
  }
  return out;
}
