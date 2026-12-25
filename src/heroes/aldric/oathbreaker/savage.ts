import { slash } from "../../../combat";
import type { MoveCue } from "../../../types/moves";
import { wrathShare } from "./wrath";

const GROWTH = { reach: 0.7, power: 0.95, base: 0.85, width: 0.45 } as const;

interface Arc {
  radius: number;
  from: number;
  to: number;
  width: number;
  squash?: number;
}

/** the arc of a savage cut, as wide as the Wrath behind it */
export const savageSlashAt = (at: number, arc: Arc): MoveCue => ({
  at,
  play: () => {
    const k = wrathShare();
    slash({
      ...arc,
      radius: arc.radius * (1 + GROWTH.reach * k),
      width: arc.width * (1 + GROWTH.width * k),
      life: 0.16 + 0.1 * k,
    });
  },
});

export const savageReach = (): number => 1 + GROWTH.reach * wrathShare();

export const savagePower = (): number => GROWTH.base + GROWTH.power * wrathShare();
