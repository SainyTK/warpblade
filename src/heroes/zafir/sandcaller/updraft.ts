import { formRamp, own, tech } from "../../../combat";
import { WALK } from "../../../constants/walk";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { insideStorm } from "./storms";

const TWICE_AS_HIGH = Math.SQRT2;
const FRESH_JUMP = 0.95;

export interface UpdraftState {
  footed: boolean;
}

export const freshUpdraft = (): UpdraftState => ({ footed: true });

export function rideUpdraft(): void {
  const state = own<UpdraftState>();
  const { footed } = state;
  state.footed = hero.ground;
  const jumped = footed && !hero.ground && !hero.run && hero.vy < -WALK.rise * FRESH_JUMP;
  if (!jumped || tech("za_sand_updraft") === 0 || !insideStorm(hero.x)) {
    return;
  }
  hero.vy *= TWICE_AS_HIGH;
  const ramp = formRamp();
  vfx({ kind: "book", book: "tornado", x: hero.x, y: hero.y - 40, ramp, size: 90, life: 0.34 });
  vfx({
    kind: "sparks",
    x: hero.x,
    y: hero.y,
    ramp,
    count: 12,
    angle: 90,
    spread: 40,
    speed: 260,
    life: 0.3,
    length: 4,
  });
  sfx.swingHeavy(1.4);
}

export const airOverStorm = (): boolean => tech("za_sand_updraft") > 1 && insideStorm(hero.x) !== null;
