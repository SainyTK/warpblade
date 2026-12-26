import { ascended, own, tech } from "../../../combat";
import type { MoveRun } from "../../../types/moves";
import { ASSASSIN_RUN } from "./assassin";
import { giveVeil, hide, isHidden, onEdge, reveal, spendVeil, type VeilState } from "./veil";

const STAYS_HIDDEN = 1.2;
const EDGE_POWER = 1.5;

const striking = (run: MoveRun): boolean =>
  (run.def.button === "light" || run.def.button === "heavy") && run.def.kind !== "execute";

function strikeOnEdge(run: MoveRun): void {
  if (!onEdge()) {
    return;
  }
  own<VeilState>().vanishLeft = 0;
  giveVeil();
  run.power *= tech("ve_ns_edge") > 1 ? EDGE_POWER : 1;
}

export function strikeFromHiding(run: MoveRun): void {
  if (!isHidden() || !striking(run)) {
    return;
  }
  run.n = ASSASSIN_RUN;
  strikeOnEdge(run);
  if (ascended("ve_long_night") && spendVeil()) {
    hide(STAYS_HIDDEN);
    return;
  }
  reveal();
}
