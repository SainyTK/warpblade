import { DEFENSE_SECONDS } from "../../constants/defense";
import { HINT_SECONDS, HINT_START_SECONDS, HINTS, type HintId } from "../../constants/hints";
import { game } from "../../game/state";
import { loadHintsSeen, saveHintsSeen } from "../../services/hintsSeen";
import type { CrystalWatch } from "../../types/defense";
import { byId } from "../dom";
import { isTouchMode } from "../touch/touchMode";
import { crystalView } from "./crystalPiece";

const line = byId("hintLine");
const seen = new Set(loadHintsSeen());
let showing: { id: HintId; until: number } | null = null;

const DUE: Readonly<Record<HintId, (view: CrystalWatch) => boolean>> = {
  hold: ({ secondsLeft }) => secondsLeft < DEFENSE_SECONDS - HINT_START_SECONDS,
  gate: ({ gates = 0 }) => seen.has("hold") && gates > 0,
  surge: ({ ready }) => ready === true,
};

function nextHint(view: CrystalWatch): HintId | undefined {
  return (Object.keys(DUE) as HintId[]).find((id) => !seen.has(id) && DUE[id](view));
}

function show(id: HintId): void {
  seen.add(id);
  saveHintsSeen([...seen]);
  showing = { id, until: game.t + HINT_SECONDS };
  line.textContent = HINTS[id][isTouchMode() ? "touch" : "keys"];
  line.hidden = false;
}

function hide(): void {
  if (!showing) return;
  showing = null;
  line.hidden = true;
}

export function updateHintLine(): void {
  const view = crystalView();
  if (!view) return hide();
  if (showing && game.t < showing.until && game.t > showing.until - HINT_SECONDS - 1) return;
  hide();
  const next = nextHint(view);
  if (next) show(next);
}
