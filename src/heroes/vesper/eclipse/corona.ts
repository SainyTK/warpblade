import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { RAMPS, vfx } from "../../../vfx";
import { giveHalo, inEclipse } from "./halo";

const RADIUS = 62;
const WIDE = 90;
const CHEST = 18;
const BLOW = { power: 1.8, breaks: 1, push: 120 } as const;
const PULL = { power: 1.8, breaks: 1, pull: 10 } as const;
const HALO = 30;

/** a ring of light and dark around her that marks every foe it strikes with both blades */
export function corona(): void {
  const wide = inEclipse() || tech("ve_ed_corona") > 0;
  const radius = wide ? WIDE : RADIUS;
  const y = hero.y - CHEST;
  vfx({ kind: "ring", x: hero.x, y, ramp: RAMPS.dusk, radius, life: 0.3, bend: 0.7 });
  vfx({ kind: "ring", x: hero.x, y, ramp: RAMPS.dawn, radius: radius * 0.82, life: 0.24, bend: 0.3, delay: 0.04 });
  vfx({ kind: "book", book: "orb", x: hero.x, y, ramp: formRamp(), size: radius * 0.8, life: 0.2 });
  strikeAround(hero.x, y, radius, tech("ve_ed_corona") > 1 ? PULL : BLOW, { kind: "skill", move: "corona" });
  giveHalo(HALO);
  shake(0.14, 2);
  sfx.shatter(1.1);
}
