import type { DuelHintId } from "../constants/hints";
import { HINT_NEAR } from "../constants/hints";
import { game, hero } from "../game/state";
import { executable } from "./execute";
import { burstReady } from "./meters";

const near = (x: number): boolean => Math.abs(x - hero.x) <= HINT_NEAR;

let told: ReadonlySet<DuelHintId> | null = null;

export function tellMoments(moments: readonly DuelHintId[] | null): void {
  told = moments ? new Set(moments) : null;
}

function seenMoments(): ReadonlySet<DuelHintId> {
  const now = new Set<DuelHintId>();
  for (const foe of game.enemies) {
    if (foe.hp <= 0 || !near(foe.x)) {
      continue;
    }
    if (foe.duel.tell === "gold") {
      now.add("gold");
    }
    if (foe.duel.tell === "red") {
      now.add("red");
    }
    if (foe.duel.steel > 0) {
      now.add("steel");
    }
  }
  if (executable()) {
    now.add("broken");
  }
  if (burstReady()) {
    now.add("burst");
  }
  return now;
}

export const duelMoments = (): ReadonlySet<DuelHintId> => told ?? seenMoments();
