import type { FormId } from "../../types/heroSheet";
import { el } from "../dom";
import { hasFrame, showHeroFigure } from "../heroFigure";

const POWER = "power";
const BREATH = ["idle1", "idle2"] as const;

export function classFigure(hero: string, form: FormId): HTMLElement {
  const box = el("span", "pick-figure");
  const frames = hasFrame(hero, form, POWER) ? [POWER] : [...BREATH];
  box.dataset.frames = String(frames.length);
  for (const frame of frames) {
    const img = el("img", "");
    img.alt = "";
    showHeroFigure(img, hero, form, frame);
    box.append(img);
  }
  return box;
}
