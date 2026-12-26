import "./endingScreen.css";
import { ENDINGS } from "../../constants/ending";
import { CHARACTERS } from "../../heroes/roster";
import { STAGES } from "../../stages";
import { endingIsFresh, endingRecord, shownEnding } from "../../store/ending";
import type { MenuView } from "../../types/menu";
import { BASE_FORM, formOf } from "../../utils/forms";
import { minutesSeconds } from "../../utils/runReport";
import { el } from "../dom";
import { showHeroFigure } from "../heroFigure";
import { leaveEnding } from "./menuActions";
import { menuItem } from "./menuItem";
import { showStagePicture } from "./stagePicture";

const LINE_DELAY_MS = 1500;

export function endingScreen(): MenuView {
  const ending = ENDINGS[shownEnding()];
  const record = endingRecord();
  const hero = CHARACTERS.find(({ id }) => id === record?.hero) ?? CHARACTERS[0];
  const formDef = formOf(hero, record?.form ?? BASE_FORM);
  const fresh = endingIsFresh();
  const content = el("div", "ending");
  content.toggleAttribute("data-fresh", fresh);
  content.style.setProperty("--accent", formDef.look.accent);

  const scene = el("div", "ending-scene");
  const picture = el("img", "stage-picture");
  picture.alt = "";
  showStagePicture(picture, ending.place);
  const figure = el("img", "ending-hero");
  showHeroFigure(figure, hero.id, formDef.id);
  figure.alt = hero.name;
  scene.append(picture, figure);

  const story = el("div", "ending-story");
  const lines = ending.lines(hero.name);
  story.append(...lines.map((line) => el("p", "", line)));
  const who = el("p", "ending-who");
  who.append(el("b", "", hero.name), el("span", "", formDef.name));
  const time = minutesSeconds(record?.seconds ?? 0);
  story.append(who, el("p", "ending-time", `${STAGES[ending.stage].name} cleared in ${time}`));
  story.append(el("p", "ending-thanks", "Thank you for playing"));
  [...story.children].forEach((line, i) => {
    (line as HTMLElement).style.setProperty("--delay", `${i * LINE_DELAY_MS}ms`);
  });

  const next = menuItem(fresh ? "Continue" : "Back", leaveEnding);
  next.classList.add("menu-back");
  content.append(scene, story, next);
  return { title: ending.title, subtitle: "", content, focus: next };
}
