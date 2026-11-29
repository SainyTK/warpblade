import type { Card } from "../types/game";
import { applyCard, cloneBuild } from "./buildEdits";
import { heroDps } from "./heroDps";
import type { PickContext } from "./pickContext";

export function strongestCard(context: PickContext, cards: readonly Card[]): Card {
  const { game, hero, level, build, crowd } = context;
  let best = cards[0];
  let bestDps = -1;
  for (const card of cards) {
    const trial = cloneBuild(build);
    applyCard(trial, card);
    const dps = heroDps(game, hero, level, trial, crowd);
    if (dps > bestDps) {
      bestDps = dps;
      best = card;
    }
  }
  return best;
}
