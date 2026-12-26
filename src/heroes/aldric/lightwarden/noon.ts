import { formRamp, own, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { gainOath } from "../shared/oath";

export interface NoonState {
  noon: number;
}

export const freshNoon = (): NoonState => ({ noon: 0 });

const EVERY = [0, 3, 2] as const;
const SUN = { radius: 200, power: 4, breaks: 2, push: 120, oath: 50, high: 60 } as const;

function strikeNoon(): void {
  const ramp = formRamp();
  const x = hero.x;
  const y = hero.y - SUN.high / 2;
  strikeAround(
    x,
    y,
    SUN.radius,
    { power: SUN.power, breaks: SUN.breaks, push: SUN.push },
    { kind: "core", move: "noon" },
  );
  gainOath(SUN.oath);
  vfx({ kind: "book", book: "pillar", x, y: hero.y - SUN.high, ramp, size: 150, life: 0.36 });
  vfx({ kind: "ring", x, y, ramp, radius: SUN.radius, life: 0.4, bend: 0.8 });
  shake(0.24, 3.4);
  sfx.boom();
}

export function countNoon(): void {
  const every = EVERY[tech("al_lw_noon")];
  if (every === 0) {
    return;
  }
  const state = own<NoonState>();
  state.noon++;
  sfx.chime(state.noon + 3);
  if (state.noon >= every) {
    state.noon = 0;
    strikeNoon();
  }
}

export function breakNoon(): void {
  own<NoonState>().noon = 0;
}
