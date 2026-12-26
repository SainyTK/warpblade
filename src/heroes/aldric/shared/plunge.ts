import { slam, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";
import { landingBlow, landingReach } from "./common";

const SHOCK = { radius: 36, power: 1.3, size: 60 } as const;

export function plungeLands(): void {
  const reach = landingReach();
  strikeAround(hero.x, hero.y - 10, SHOCK.radius * reach, landingBlow({ power: SHOCK.power, breaks: 1, push: 140 }), {
    kind: "heavy",
    move: "plunge",
  });
  slam(hero.x, hero.y, SHOCK.size * reach);
}
