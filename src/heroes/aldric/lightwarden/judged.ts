import { ascended, slam, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { OATH } from "../shared/oath";
import { patchList } from "./hallowed";

const FALLS = { share: 0.8, least: 2, perOath: 0.044, beyond: 34, more: 14, up: 14, size: 70 } as const;

export function judgePatches(spent: number): void {
  if (!ascended("al_many")) {
    return;
  }
  for (const patch of patchList()) {
    if (Math.abs(patch.x - hero.x) < FALLS.beyond) {
      continue;
    }
    strikeAround(
      patch.x,
      patch.y - FALLS.up,
      patch.half + FALLS.more,
      {
        power: (FALLS.least + FALLS.perOath * spent) * FALLS.share,
        breaks: 1 + Math.floor(spent / 25),
        push: 120,
        weight: spent >= OATH.mark ? "crush" : "heavy",
      },
      { kind: "core", move: "judged" },
    );
    slam(patch.x, patch.y, FALLS.size);
  }
}
