import { ascended, formRamp, own, start, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Landed } from "../../../types/moves";
import { RAMPS, vfx } from "../../../vfx";
import { type ShadowState, shadowDance } from "../shared/shadow";
import type { FlowState } from "./flow";
import { giveHalo, inEclipse, lengthenEclipse } from "./halo";

const RADIUS = 62;
const WIDE = 90;
const CHEST = 18;
const BLOW = { power: 1.8, breaks: 1, push: 120 } as const;
const PULL = { power: 1.8, breaks: 1, pull: 10 } as const;
const HALO = 30;
const CROWN_SECONDS = 1;

function flare(x: number, feet: number): Landed[] {
  const wide = inEclipse() || tech("ve_ed_corona") > 0;
  const radius = wide ? WIDE : RADIUS;
  const y = feet - CHEST;
  vfx({ kind: "ring", x, y, ramp: RAMPS.dusk, radius, life: 0.3, bend: 0.7 });
  vfx({ kind: "ring", x, y, ramp: RAMPS.dawn, radius: radius * 0.82, life: 0.24, bend: 0.3, delay: 0.04 });
  vfx({ kind: "book", book: "orb", x, y, ramp: formRamp(), size: radius * 0.8, life: 0.2 });
  return strikeAround(x, y, radius, tech("ve_ed_corona") > 1 ? PULL : BLOW, { kind: "skill", move: "corona" });
}

function flareAtShadow(): Landed[] {
  const shadow = own<ShadowState>().shadow;
  return shadow && tech("ve_ed_second") > 0 ? flare(shadow.x, shadow.y) : [];
}

export function corona(): void {
  const struck = [...flare(hero.x, hero.y), ...flareAtShadow()];
  if (struck.length > 0 && tech("ve_ed_second") > 1) {
    shadowDance(own<FlowState>().danced);
  }
  giveHalo(HALO);
  shake(0.14, 2);
  sfx.shatter(1.1);
}

export function pressCorona(): boolean {
  if (!inEclipse() || !ascended("ve_crown")) {
    return start("corona");
  }
  if (!start("crown")) {
    return false;
  }
  lengthenEclipse(-CROWN_SECONDS);
  return true;
}
