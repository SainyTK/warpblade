import { slam, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";

const SHOCK = { radius: 36, wide: 62, power: 1.3 } as const;

/** the plunge has met the floor: a shock around her, wider and tripping foes with Falling Mountain */
export function plungeShock(): void {
  const wide = tech("br_plunge") > 0;
  strikeAround(
    hero.x,
    hero.y - 10,
    wide ? SHOCK.wide : SHOCK.radius,
    { power: SHOCK.power, breaks: 1, push: 140, stun: wide ? 0.8 : undefined },
    { kind: "heavy", move: "plunge" },
  );
  slam(hero.x, hero.y, wide ? 80 : 60);
}
