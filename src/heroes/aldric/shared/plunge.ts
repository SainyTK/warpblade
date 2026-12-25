import { slam, strikeAround } from "../../../combat";
import { hero } from "../../../game/state";

const SHOCK = { radius: 36, power: 1.3 } as const;

export function plungeLands(): void {
  strikeAround(
    hero.x,
    hero.y - 10,
    SHOCK.radius,
    { power: SHOCK.power, breaks: 1, push: 140 },
    { kind: "heavy", move: "plunge" },
  );
  slam(hero.x, hero.y, 60);
}
