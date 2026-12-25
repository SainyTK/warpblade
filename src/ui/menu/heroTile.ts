import { FACE_PIXELS } from "../../constants/portrait";
import { startForm } from "../../store/mastery";
import { heroUnlocked } from "../../store/unlocks";
import type { CharacterDef } from "../../types/character";
import { el } from "../dom";
import { showPortrait } from "../portrait";
import { lockIcon } from "./lockIcon";

export interface HeroTile {
  root: HTMLButtonElement;
}

export function heroTile(c: CharacterDef, pick: () => void): HeroTile {
  const root = el("button", "hero-tile");
  root.type = "button";
  root.tabIndex = -1;
  root.style.setProperty("--accent", c.accent);
  root.setAttribute("aria-label", c.name);
  const face = el("img", "hero-face");
  face.alt = "";
  showPortrait(face, c.id, startForm(c.id), "face", FACE_PIXELS);
  root.append(face);
  if (!heroUnlocked(c.id)) {
    root.dataset.locked = "";
    root.append(lockIcon());
  }
  root.addEventListener("click", pick);
  return { root };
}
