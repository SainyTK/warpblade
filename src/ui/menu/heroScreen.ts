import "./heroScreen.css";
import { character, setCharacter } from "../../game/state";
import { CHARACTERS } from "../../heroes/roster";
import { sfx } from "../../services/audio";
import { saveHeroChoice } from "../../services/heroChoice";
import { startForm } from "../../store/mastery";
import { bank } from "../../store/meta";
import { buyUnlock, heroUnlocked, unlockState } from "../../store/unlocks";
import type { CharacterDef } from "../../types/character";
import type { HeroIntent, MenuView } from "../../types/menu";
import { formOf } from "../../utils/forms";
import { coinAmount } from "../coinIcon";
import { el } from "../dom";
import { backItem } from "./backItem";
import { classTree } from "./classTree";
import { type HeroPage, heroPage } from "./heroPage";
import { heroTile } from "./heroTile";
import { beginExpedition, beginLords } from "./journeyActions";
import { focusEntry, onAdjust } from "./menuNav";
import { heroIntent, showScreen } from "./menuState";

const AFTER_HERO: Readonly<Record<HeroIntent, () => void>> = {
  stage: () => showScreen("stage"),
  expedition: beginExpedition,
  lords: beginLords,
};

function choose(c: CharacterDef): void {
  setCharacter(c);
  saveHeroChoice(c.id);
}

function act(panel: HTMLElement, c: CharacterDef, page: HeroPage): void {
  if (!page.lock) {
    choose(c);
    AFTER_HERO[heroIntent()]();
    return;
  }
  const def = page.lock.def;
  if (unlockState(def) !== "forSale" || (def.price ?? 0) > bank()) {
    sfx.denied();
    page.lock.deny();
    return;
  }
  if (panel.dataset.armed === undefined) {
    panel.dataset.armed = "";
    page.lock.show(true);
    return;
  }
  choose(c);
  if (buyUnlock(def.id)) {
    sfx.learn();
  }
}

export function heroScreen(): MenuView {
  const pages = CHARACTERS.map(heroPage);
  const panel = el("div", "hero-panel");
  panel.tabIndex = 0;
  panel.setAttribute("role", "button");
  panel.dataset.nav = "";
  panel.append(...pages.map((p) => p.root));
  const tree = el("div", "hero-classes");
  const content = el("div", "menu-main hero-screen");
  let at = 0;
  const disarm = (): void => {
    if (panel.dataset.armed === undefined) {
      return;
    }
    delete panel.dataset.armed;
    pages[at].lock?.show(false);
  };
  const show = (i: number): void => {
    disarm();
    tiles[at].root.removeAttribute("aria-current");
    pages[at].root.removeAttribute("data-shown");
    at = i;
    const c = CHARACTERS[i];
    const page = pages[i];
    tiles[i].root.setAttribute("aria-current", "true");
    page.root.dataset.shown = "";
    panel.dataset.hero = c.id;
    panel.setAttribute("aria-label", page.lock ? `${c.name}, locked` : `Play ${c.name}`);
    page.wear(formOf(c, startForm(c.id)));
    content.style.setProperty("--accent", formOf(c, startForm(c.id)).look.accent);
    tree.replaceChildren(classTree(c, page.wear, !!page.lock).root);
  };
  const tiles = CHARACTERS.map((c, i) =>
    heroTile(c, () => {
      show(i);
      focusEntry(panel);
    }),
  );
  onAdjust(panel, (step) => show((at + step + CHARACTERS.length) % CHARACTERS.length));
  panel.addEventListener("click", () => act(panel, CHARACTERS[at], pages[at]));
  panel.addEventListener("blur", disarm);
  panel.addEventListener("focus", () => pages[at].wear(formOf(CHARACTERS[at], startForm(CHARACTERS[at].id))));
  const roster = el("div", "hero-roster");
  roster.setAttribute("aria-label", "Heroes");
  roster.append(...tiles.map((tile) => tile.root));
  content.append(roster, panel, tree, backItem());
  show(Math.max(0, CHARACTERS.indexOf(character)));
  const locked = CHARACTERS.some((c) => !heroUnlocked(c.id));
  const keys = matchMedia("(any-pointer: fine)").matches
    ? "A D to look, J to choose, S for classes"
    : "Tap a hero to look, tap the panel to choose";
  const subtitle = locked ? coinAmount(bank(), "bank") : keys;
  return { title: "Choose a hero", subtitle, content, focus: panel };
}
