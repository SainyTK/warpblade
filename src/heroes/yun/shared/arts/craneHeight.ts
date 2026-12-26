import { giveEnergy, tech } from "../../../../combat";
import { hero } from "../../../../game/state";

const GAIN = 4 / 3;
const ENERGY = 5;

export const heightGain = (): number => (tech("yu_high") > 0 && !hero.ground ? GAIN : 1);

export function feedFromHeight(): void {
  if (tech("yu_high") > 1 && !hero.ground) {
    giveEnergy(ENERGY);
  }
}
