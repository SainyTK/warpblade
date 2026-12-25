import { own } from "../../../combat";
import type { GaugeView } from "../../../types/moves";
import { type FocusState, focusCap } from "./focus";

export function focusGauge(lit = false): GaugeView {
  const state = own<FocusState>();
  return { kind: "pips", label: "FOCUS", value: state.focus, max: focusCap(), lit: lit || state.ready > 0 };
}
