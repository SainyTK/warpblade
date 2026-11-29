import type { Card } from "../types/game";
import type { CardPolicy } from "../types/model";
import type { PickContext } from "./pickContext";
import { plannedCard } from "./plannedCard";
import { strongestCard } from "./strongestCard";

const CHOOSERS: Readonly<Record<CardPolicy, (context: PickContext, cards: readonly Card[]) => Card>> = {
  random: (context, cards) => context.random.pick(cards),
  planned: plannedCard,
  strongest: strongestCard,
};

export function chooseCard(policy: CardPolicy, context: PickContext, cards: readonly Card[]): Card {
  return CHOOSERS[policy](context, cards);
}
