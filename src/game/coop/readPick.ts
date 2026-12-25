import type { Card } from "../../types/build";
import type { PickWire } from "../../types/coop";
import type { PickAnswer } from "../../types/pick";
import { ascensionCards, availableCards, cardKey, classCards } from "../../utils/cards";
import { cardView, nextPick } from "../progress";

const REST: Card = { type: "rest", id: "rest" };

function openCards(): Card[] {
  const view = cardView();
  const kind = nextPick();
  if (kind === "class") {
    return classCards(view.hero);
  }
  if (kind === "ascension") {
    return ascensionCards(view.hero, view.form);
  }
  return kind === "technique" ? [...availableCards(view), REST] : [];
}

function readCard(wire: PickWire): Card | null {
  const key = `${wire.type}:${wire.id}`;
  return openCards().find((card) => cardKey(card) === key) ?? null;
}

export function readAnswer(answer: PickAnswer<PickWire>): PickAnswer<Card> | null {
  if (answer.t !== "take" && answer.t !== "banish") {
    return answer;
  }
  const card = readCard(answer.card);
  return card ? { t: answer.t, card } : null;
}

const writeCard = (card: Card): PickWire => ({ type: card.type, id: card.id });

export function writeAnswer(answer: PickAnswer<Card>): PickAnswer<PickWire> {
  if (answer.t !== "take" && answer.t !== "banish") {
    return answer;
  }
  return { t: answer.t, card: writeCard(answer.card) };
}
