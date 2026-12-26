import { formRamp, heal, own, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";

export interface PaybackState {
  borne: number;
}

export const freshPayback = (): PaybackState => ({ borne: 0 });

const PAY = { most: 60, radius: 52, reach: 0.7, power: 1.2, perWrath: 0.05, push: 200, heal: 0.002, up: 16 } as const;

export function noteBorne(wrath: number): void {
  const state = own<PaybackState>();
  state.borne = Math.min(PAY.most, state.borne + wrath);
}

export function payBack(): void {
  const state = own<PaybackState>();
  const { borne } = state;
  state.borne = 0;
  const rank = tech("al_ob_payback");
  if (rank === 0 || borne <= 0) {
    return;
  }
  const radius = PAY.radius + PAY.reach * borne;
  const y = hero.y - PAY.up;
  const ramp = formRamp();
  strikeAround(
    hero.x,
    y,
    radius,
    { power: PAY.power + PAY.perWrath * borne, breaks: 1, push: PAY.push },
    { kind: "core", move: "payback" },
  );
  vfx({ kind: "ring", x: hero.x, y, ramp, radius, life: 0.28, bend: 0.8 });
  vfx({ kind: "book", book: "flame", x: hero.x, y, ramp, size: radius, life: 0.26 });
  shake(0.18, 2.6);
  sfx.boom();
  if (rank > 1) {
    heal(PAY.heal * borne);
  }
}
