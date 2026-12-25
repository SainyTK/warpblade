import "./buttonMark.css";
import { BUTTON_KEY, BUTTON_NAME } from "../constants/input";
import type { Button } from "../types/moves";
import { buttonGlyphUrl } from "./buttonGlyph";
import { el } from "./dom";
import { isTouchMode } from "./touch/touchMode";

export function buttonMark(button: Button, accent: string): HTMLElement {
  if (isTouchMode()) {
    const glyph = el("img", "button-mark");
    glyph.alt = BUTTON_NAME[button];
    glyph.src = buttonGlyphUrl(button, accent);
    return glyph;
  }
  const key = el("kbd", "", BUTTON_KEY[button]);
  key.title = BUTTON_NAME[button];
  return key;
}
