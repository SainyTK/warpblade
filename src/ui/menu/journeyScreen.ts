import "./journey.css";
import { EXPEDITION, LEG_KIND_NAME, LEG_KIND_TEXT, LEG_PAY_NAME } from "../../constants/journey";
import { choosePact, currentJourney } from "../../game/journey";
import { character, game, hero, progress } from "../../game/state";
import { STAGES } from "../../stages";
import { pactById } from "../../store/bonds";
import type { PactId } from "../../types/bond";
import type { Door, Journey } from "../../types/journey";
import type { MenuView } from "../../types/menu";
import { formOf } from "../../utils/forms";
import { bondIcon } from "../bondIcon";
import { coinAmount } from "../coinIcon";
import { el } from "../dom";
import { endHere, pressOn, takeDoor } from "./journeyActions";
import { menuItem } from "./menuItem";
import { showScreen } from "./menuState";
import { stageAccent } from "./stageAccent";
import { showStagePicture } from "./stagePicture";

function meter(label: string, share: number, kind: string): HTMLElement {
  const box = el("span", "way-meter");
  box.dataset.kind = kind;
  const bar = el("span", "way-bar");
  const fill = el("i", "");
  fill.style.width = `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`;
  bar.append(fill);
  box.append(el("small", "", label), bar);
  return box;
}

function status(journey: Journey): HTMLElement {
  const box = el("div", "way-status");
  box.append(
    meter(character.name, hero.hp / progress.stats.hp, "hero"),
    meter("Crystal", journey.crystal, "crystal"),
    el("span", "way-level", `Level ${progress.level}`),
    coinAmount(game.coins),
  );
  if (journey.pacts.length) {
    const held = el("span", "way-pacts");
    for (const id of journey.pacts) {
      const icon = bondIcon(id);
      icon.title = pactById(id)?.name ?? id;
      held.append(icon);
    }
    box.append(held);
  }
  return box;
}

function pactCard(id: PactId): HTMLButtonElement {
  const pact = pactById(id);
  const card = el("button", "way way-pact");
  card.type = "button";
  card.dataset.nav = "";
  const art = el("span", "way-art");
  art.append(bondIcon(id));
  const body = el("span", "way-body");
  body.append(
    el("b", "way-name", pact?.name ?? id),
    el("span", "way-gift", pact?.gift ?? ""),
    el("span", "way-cost", pact?.cost ?? ""),
  );
  card.append(art, body);
  card.addEventListener("click", () => {
    choosePact(id);
    showScreen("journey");
  });
  return card;
}

function doorCard(door: Door, index: number): HTMLButtonElement {
  const stage = STAGES[door.stage];
  const card = el("button", "way way-door");
  card.type = "button";
  card.dataset.nav = "";
  card.style.setProperty("--accent", stageAccent(door.stage));
  const art = el("span", "way-art");
  const picture = el("img", "way-picture");
  picture.alt = "";
  showStagePicture(picture, door.stage);
  art.append(picture, el("span", "way-kind", LEG_KIND_NAME[door.kind]));
  const body = el("span", "way-body");
  body.append(
    el("b", "way-name", stage.name),
    el("span", "way-text", LEG_KIND_TEXT[door.kind]),
    el("span", "way-pay", LEG_PAY_NAME[door.pay]),
  );
  card.append(art, body);
  card.addEventListener("click", () => {
    void takeDoor(index);
  });
  return card;
}

const legName = (journey: Journey): string =>
  journey.leg > EXPEDITION.legs ? `Leg ${journey.leg}` : `Leg ${journey.leg} of ${EXPEDITION.legs}`;

function choices(journey: Journey): HTMLElement {
  const cards = el("div", "ways");
  if (journey.phase === "pacts") {
    cards.append(...journey.pactChoices.map(pactCard));
  } else {
    cards.append(...journey.doors.map(doorCard));
  }
  return cards;
}

function homeScreen(journey: Journey, content: HTMLElement): MenuView {
  const list = el("nav", "menu-list");
  list.append(menuItem("Go home", endHere), menuItem("Go deeper", pressOn));
  content.append(list);
  return {
    title: "The way home is open",
    subtitle: `${journey.cleared} legs cleared. Foes grow with every leg from here.`,
    content,
    state: `home:${journey.leg}`,
  };
}

export function journeyScreen(): MenuView {
  const journey = currentJourney();
  const content = el("div", "menu-main journeys");
  if (!journey) {
    content.append(menuItem("Back", () => showScreen("main")));
    return { title: "", subtitle: "", content };
  }
  content.style.setProperty("--accent", formOf(character, hero.form).look.accent);
  content.append(status(journey));
  if (journey.phase === "home") {
    return homeScreen(journey, content);
  }
  const pacts = journey.phase === "pacts";
  const leave = menuItem("End the journey", endHere, "End it here? Press again");
  leave.classList.add("menu-back");
  content.append(choices(journey), leave);
  return {
    title: pacts ? "Make a Pact" : legName(journey),
    subtitle: pacts ? "It holds until the journey ends" : "Choose a door",
    content,
    state: `${journey.phase}:${journey.leg}:${journey.pacts.length}`,
  };
}
