import type { HeroKit } from "../types/kit";
import type { Button } from "../types/moves";

export function buttonCost(kit: HeroKit, button: Button): number {
  const costs = Object.values(kit.moves)
    .filter((m) => m.button === button && (m.energy ?? 0) > 0)
    .map((m) => m.energy ?? 0);
  return costs.length ? Math.min(...costs) : 0;
}
