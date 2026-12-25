import { BUST_PIXELS } from "../../constants/portrait";
import { startForm } from "../../store/mastery";
import { heroUnlock, heroUnlocked } from "../../store/unlocks";
import type { CharacterDef } from "../../types/character";
import type { FormDef } from "../../types/form";
import { formOf } from "../../utils/forms";
import { el } from "../dom";
import { showHeroFigure } from "../heroFigure";
import { showPortrait } from "../portrait";
import { formButtons } from "./formButtons";
import { type HeroLock, heroLock } from "./heroLock";

export interface HeroPage {
  root: HTMLElement;
  lock: HeroLock | null;
  wear: (f: FormDef) => void;
}

function skillMarks(c: CharacterDef): HTMLElement {
  const marks = el("span", "hero-skill");
  marks.setAttribute("aria-label", `Skill ${c.skill} of 3`);
  marks.append(el("small", "", "Skill"));
  for (let i = 1; i <= 3; i++) {
    marks.append(el("i", i <= c.skill ? "on" : ""));
  }
  return marks;
}

export function heroPage(c: CharacterDef): HeroPage {
  const root = el("section", "hero-page");
  const art = el("div", "hero-art");
  const bust = el("img", "hero-bust");
  bust.alt = "";
  const figure = el("img", "hero-figure");
  figure.alt = "";
  art.append(bust, figure);
  const info = el("div", "hero-info");
  const head = el("div", "hero-head");
  const title = el("span", "hero-title");
  head.append(el("strong", "hero-name", c.name), skillMarks(c));
  const core = el("p", "hero-core");
  core.append(el("small", "", "Core"), el("span", "", c.core));
  const formName = el("span", "hero-form");
  const buttons = el("div", "hero-buttons");
  info.append(head, title, core, formName, buttons);
  root.append(art, info);
  const wear = (f: FormDef): void => {
    root.style.setProperty("--accent", f.look.accent);
    showPortrait(bust, c.id, f.id, "bust", BUST_PIXELS);
    showHeroFigure(figure, c.id, f.id);
    title.textContent = c.title;
    formName.textContent = f.name;
    buttons.replaceChildren(formButtons(f));
  };
  wear(formOf(c, startForm(c.id)));
  const def = heroUnlock(c.id);
  if (!def || heroUnlocked(c.id)) {
    return { root, lock: null, wear };
  }
  root.dataset.locked = "";
  const lock = heroLock(def);
  info.append(lock.root);
  return { root, lock, wear };
}
