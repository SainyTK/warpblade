import { own, tech } from "../../../combat";
import { dropSword } from "../shared/swordRain";
import type { SwordCut } from "../shared/swordTypes";

const DROP = { power: 1.3, breaks: 0.35, kind: "skill", move: "heavenDrop", half: 13 } as const;

export interface RainState {
  rainLeft: number;
}

export const freshRain = (): RainState => ({ rainLeft: 0 });

export const beginRain = (seconds: number): void => {
  own<RainState>().rainLeft = seconds;
};

export function tickRain(dt: number): void {
  const state = own<RainState>();
  state.rainLeft = Math.max(0, state.rainLeft - dt);
}

const raining = (): boolean => own<RainState>().rainLeft > 0;

export const earthCut = (): Partial<SwordCut> =>
  tech("yu_im_heaven") > 0 && raining() ? { landed: ({ x, y }) => dropSword(x, y - 1, DROP) } : {};

export const heavenCut = (cut: SwordCut): SwordCut =>
  tech("yu_im_heaven") > 1 && raining() ? { ...cut, first: (foe) => dropSword(foe.x, foe.y - 1, DROP) } : cut;
