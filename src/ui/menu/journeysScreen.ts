import "./journey.css";
import { LORDS } from "../../constants/journey";
import { FACE_PIXELS } from "../../constants/portrait";
import { stageUnlockId } from "../../constants/unlocks";
import { canResume, lordsOpen, metLords } from "../../game/journey";
import { setCharacter } from "../../game/state";
import { CHARACTERS } from "../../heroes/roster";
import { sfx } from "../../services/audio";
import { STAGES } from "../../stages";
import { vowById } from "../../store/bonds";
import { dailyDone, dailyPay, dailyStreak, today } from "../../store/daily";
import { journeyBest } from "../../store/journeyRecords";
import { stagesCleared } from "../../store/stageRecords";
import { isFound } from "../../store/unlocks";
import type { MenuView } from "../../types/menu";
import { bondIcon } from "../bondIcon";
import { el } from "../dom";
import { showPortrait } from "../portrait";
import { backItem } from "./backItem";
import { continueExpedition } from "./journeyActions";
import { lockIcon } from "./lockIcon";
import { startStage } from "./menuActions";
import { menuItem } from "./menuItem";
import { chooseHeroFor } from "./menuState";
import { shakeNode } from "./shakeNode";
import { showStagePicture } from "./stagePicture";

interface Way {
  id: string;
  name: string;
  text: string;
  note: string;
  open: boolean;
  lock: string;
  art: HTMLElement;
  begin: () => void;
}

const travelled = (): boolean => stagesCleared() > 0 || isFound(stageUnlockId("marsh"));

const legs = (count: number): string => `${count} ${count === 1 ? "leg" : "legs"}`;

function iconArt(id: string): HTMLElement {
  const art = el("span", "way-art");
  art.append(bondIcon(id));
  return art;
}

function expedition(): Way {
  const saved = canResume();
  const best = journeyBest("expedition");
  return {
    id: "expedition",
    name: "Expedition",
    text: "Six legs with one build. Choose a door after each, and make Pacts on the way.",
    note: saved ? `Continue at leg ${saved.leg}` : best ? `Best ${legs(best)}` : "New",
    open: travelled(),
    lock: "Clear the Sunlit Ruins",
    art: iconArt("expedition"),
    begin: () => (saved ? continueExpedition() : chooseHeroFor("expedition")),
  };
}

function lords(): Way {
  const best = journeyBest("lords");
  return {
    id: "lords",
    name: "Hall of Lords",
    text: "Every boss you have felled, one after another, at level 30. Each fall cracks the crystal.",
    note: best ? `Best ${best} of ${metLords().length}` : `${metLords().length} lords wait`,
    open: lordsOpen(),
    lock: `Fell ${LORDS.least} different bosses, ${metLords().length} so far`,
    art: iconArt("lords"),
    begin: () => chooseHeroFor("lords"),
  };
}

function dailyNote(streak: number): string {
  const row = streak > 0 ? `, ${streak} in a row` : "";
  return dailyDone() ? `Done today${row}` : `${dailyPay(streak + 1)} gold${row}`;
}

function daily(): Way {
  const rift = today();
  const hero = CHARACTERS.find((c) => c.id === rift.hero) ?? CHARACTERS[0];
  const vows = rift.vows.map((id) => vowById(id)?.name ?? id).join(" and ");
  const streak = dailyStreak();
  const art = el("span", "way-art way-daily");
  const picture = el("img", "way-picture");
  picture.alt = "";
  showStagePicture(picture, rift.stage);
  const face = el("img", "way-face");
  face.alt = "";
  showPortrait(face, hero.id, "base", "face", FACE_PIXELS);
  art.append(picture, face);
  return {
    id: "daily",
    name: "Daily Rift",
    text: `Today ${hero.name} holds ${STAGES[rift.stage].name} under ${vows}.`,
    note: dailyNote(streak),
    open: travelled(),
    lock: "Clear the Sunlit Ruins",
    art,
    begin: () => {
      setCharacter(hero);
      void startStage({ stage: rift.stage, hyper: false, vows: rift.vows, daily: rift.key });
    },
  };
}

function wayCard(way: Way): HTMLButtonElement {
  const card = el("button", "way");
  card.type = "button";
  card.dataset.nav = "";
  card.dataset.way = way.id;
  const body = el("span", "way-body");
  body.append(el("b", "way-name", way.name), el("span", "way-text", way.text));
  const note = el("span", "way-note", way.open ? way.note : "");
  if (!way.open) {
    card.dataset.locked = "";
    note.append(lockIcon(), way.lock);
  }
  body.append(note);
  card.append(way.art, body);
  card.addEventListener("click", () => {
    if (way.open) {
      way.begin();
      return;
    }
    sfx.denied();
    shakeNode(note);
  });
  return card;
}

export function journeysScreen(): MenuView {
  const content = el("div", "menu-main journeys");
  const cards = el("div", "ways");
  cards.append(...[expedition(), lords(), daily()].map(wayCard));
  content.append(cards);
  if (canResume()) {
    const anew = menuItem("New expedition", () => chooseHeroFor("expedition"), "Leave the old one? Press again");
    anew.classList.add("menu-back");
    content.append(anew);
  }
  content.append(backItem());
  return { title: "Journeys", subtitle: "", content };
}
