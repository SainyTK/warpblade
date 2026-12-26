import "./journey.css";
import { FACE_PIXELS } from "../../constants/portrait";
import { startPractice } from "../../game/practice";
import { character } from "../../game/state";
import { CHARACTERS } from "../../heroes/roster";
import type { CharacterDef } from "../../types/character";
import type { FormDef } from "../../types/form";
import type { MenuView } from "../../types/menu";
import { formsOf } from "../../utils/forms";
import { el } from "../dom";
import { classFigure } from "../pick/classFigure";
import { showPortrait } from "../portrait";
import { backItem } from "./backItem";
import { leaveMenu } from "./menuActions";

let shownHero = "";

function classCard(c: CharacterDef, form: FormDef): HTMLButtonElement {
  const card = el("button", "way way-class");
  card.type = "button";
  card.dataset.nav = "";
  card.style.setProperty("--accent", form.look.accent);
  const art = el("span", "way-art");
  art.append(classFigure(c.id, form.id));
  const body = el("span", "way-body");
  body.append(el("b", "way-name", form.name), el("span", "way-text", form.blurb));
  card.append(art, body);
  card.addEventListener("click", () => {
    startPractice({ hero: c.id, form: form.id });
    leaveMenu();
  });
  return card;
}

function heroButton(c: CharacterDef, show: (c: CharacterDef) => void): HTMLButtonElement {
  const tile = el("button", "hero-tile");
  tile.type = "button";
  tile.dataset.nav = "";
  tile.dataset.hero = c.id;
  tile.style.setProperty("--accent", c.accent);
  tile.setAttribute("aria-label", c.name);
  const face = el("img", "hero-face");
  face.alt = "";
  showPortrait(face, c.id, "base", "face", FACE_PIXELS);
  tile.append(face);
  tile.addEventListener("click", () => show(c));
  return tile;
}

export function practiceScreen(): MenuView {
  const content = el("div", "menu-main journeys");
  const roster = el("div", "hero-roster");
  const cards = el("div", "ways");
  const show = (c: CharacterDef): void => {
    shownHero = c.id;
    for (const tile of roster.querySelectorAll<HTMLElement>(".hero-tile")) {
      tile.toggleAttribute("aria-current", tile.dataset.hero === c.id);
    }
    cards.replaceChildren(...formsOf(c).map((form) => classCard(c, form)));
  };
  roster.append(...CHARACTERS.map((c) => heroButton(c, show)));
  show(CHARACTERS.find((c) => c.id === shownHero) ?? character);
  content.append(roster, cards, backItem());
  return { title: "Practice", subtitle: "Every hero and class is open here. Nothing is counted.", content };
}
