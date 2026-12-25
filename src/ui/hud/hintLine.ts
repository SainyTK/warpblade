import { form } from "../../combat";
import { DEFENSE_SECONDS } from "../../constants/defense";
import {
  CORE_HINT_AT,
  CRYSTAL_HINTS,
  type CrystalHintId,
  DUEL_HINT_SECONDS,
  DUEL_HINT_TIMES,
  DUEL_HINTS,
  type DuelHintId,
  HINT_SECONDS,
  HINT_START_SECONDS,
} from "../../constants/hints";
import { BUTTON_KEY } from "../../constants/input";
import { character, game } from "../../game/state";
import { loadHintsSeen, saveHintsSeen } from "../../services/hintsSeen";
import type { CrystalWatch } from "../../types/defense";
import type { Button } from "../../types/moves";
import { buttonGlyphUrl } from "../buttonGlyph";
import { byId, el } from "../dom";
import { isTouchMode } from "../touch/touchMode";
import { crystalView } from "./crystalPiece";
import { duelMoments } from "./duelMoments";

const line = byId("hintLine");
const seen: Record<string, number> = loadHintsSeen();
let showing: { until: number } | null = null;
let before: ReadonlySet<DuelHintId> = new Set();

const CRYSTAL_DUE: Readonly<Record<CrystalHintId, (view: CrystalWatch) => boolean>> = {
  hold: ({ secondsLeft }) => secondsLeft < DEFENSE_SECONDS - HINT_START_SECONDS,
  gate: ({ gates = 0 }) => (seen.hold ?? 0) > 0 && gates > 0,
  surge: ({ ready }) => ready === true,
};

function count(id: string): void {
  seen[id] = (seen[id] ?? 0) + 1;
  saveHintsSeen(seen);
}

function keyOf(button: Button): HTMLElement {
  if (isTouchMode()) {
    const glyph = el("img", "hint-glyph");
    glyph.alt = BUTTON_KEY[button];
    glyph.src = buttonGlyphUrl(button, form().look.accent);
    return glyph;
  }
  return el("kbd", "", BUTTON_KEY[button]);
}

function show(text: string, seconds: number, button?: Button): void {
  showing = { until: game.t + seconds };
  line.replaceChildren(el("span", "", text), ...(button ? [keyOf(button)] : []));
  line.hidden = false;
}

function hide(): void {
  if (!showing) {
    return;
  }
  showing = null;
  line.hidden = true;
}

function crystalHint(): boolean {
  const view = crystalView();
  const id = view && (Object.keys(CRYSTAL_DUE) as CrystalHintId[]).find((h) => !seen[h] && CRYSTAL_DUE[h](view));
  if (!id) {
    return false;
  }
  count(id);
  show(CRYSTAL_HINTS[id][isTouchMode() ? "touch" : "keys"], HINT_SECONDS);
  return true;
}

function coreHint(): boolean {
  const id = `core:${character.id}`;
  if (seen[id] || game.clock < CORE_HINT_AT) {
    return false;
  }
  count(id);
  show(character.core, DUEL_HINT_SECONDS * 1.5, "core");
  return true;
}

function duelHint(now: ReadonlySet<DuelHintId>): boolean {
  const id = [...now].find((h) => !before.has(h) && (seen[h] ?? 0) < DUEL_HINT_TIMES);
  if (!id) {
    return false;
  }
  count(id);
  show(DUEL_HINTS[id].text, DUEL_HINT_SECONDS, DUEL_HINTS[id].button);
  return true;
}

export function updateHintLine(): void {
  if (game.mode !== "play") {
    hide();
    return;
  }
  const now = duelMoments();
  const busy = showing !== null && game.t < showing.until && game.t > showing.until - HINT_SECONDS - 1;
  if (!busy) {
    hide();
    if (!crystalHint() && !coreHint()) {
      duelHint(now);
    }
  }
  before = now;
}
