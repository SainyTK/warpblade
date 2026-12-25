import "./techniqueBadge.css";
import { TECHNIQUE_RANKS } from "../constants/growth";
import { TECHNIQUE_KEY } from "../constants/input";
import type { TechniqueDef } from "../types/form";
import { buttonGlyphUrl } from "./buttonGlyph";
import { el } from "./dom";
import { showPaintedIcon } from "./paintedIcon";

export function techniqueBadge(hero: string, t: TechniqueDef, rank: number, accent: string): HTMLElement {
  const badge = el("span", "technique-badge");
  badge.dataset.move = t.move;
  const glyph = el("img", "technique-glyph");
  glyph.src = buttonGlyphUrl(t.move, accent);
  glyph.alt = "";
  showPaintedIcon(glyph, hero, t.id);
  const key = el("kbd", "technique-key");
  key.textContent = TECHNIQUE_KEY[t.move];
  const pips = el("span", "technique-pips");
  for (let i = 0; i < TECHNIQUE_RANKS; i++) {
    pips.append(el("i", i < rank ? "on" : ""));
  }
  badge.append(glyph, key, pips);
  return badge;
}
