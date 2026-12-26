import { formRamp, own, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";

export interface UntouchedState {
  clean: boolean;
  poise: number;
}

export const freshUntouched = (): UntouchedState => ({ clean: true, poise: 0 });

const POISE = { each: 0.08, most: 5, chest: 18, radius: 22, perPoise: 5 } as const;

export function duelBegins(): void {
  own<UntouchedState>().clean = true;
}

export function rivalFalls(): void {
  const state = own<UntouchedState>();
  if (tech("ce_c_untouched") === 0 || !state.clean) {
    return;
  }
  state.poise = Math.min(POISE.most, state.poise + 1);
  vfx({
    kind: "ring",
    x: hero.x,
    y: hero.y - POISE.chest,
    ramp: formRamp(),
    radius: POISE.radius + POISE.perPoise * state.poise,
    life: 0.3,
    bend: 0.3,
  });
  sfx.chime(state.poise + 3);
}

export function losePoise(): void {
  const state = own<UntouchedState>();
  state.clean = false;
  state.poise = tech("ce_c_untouched") > 1 ? Math.floor(state.poise / 2) : 0;
}

export const poiseShare = (): number => 1 + POISE.each * own<UntouchedState>().poise;
