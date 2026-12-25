import type { MasterDye } from "../types/masterDye";
import { cb, cg, cr } from "./color";

const SKIN_HUES = { from: 8, to: 56 } as const;
const COLOURED = 0.18;
const STRONG_GOLD = 0.62;
const LEATHER = { saturation: 0.28, value: 0.5 } as const;
const WHITE_CLOTH = 0.5;

function hueOf(r: number, g: number, b: number, most: number, spread: number): number {
  if (most === r) {
    return ((60 * (g - b)) / spread + 360) % 360;
  }
  return most === g ? (60 * (b - r)) / spread + 120 : (60 * (r - g)) / spread + 240;
}

function turns(hue: number, saturation: number, value: number, dye: MasterDye): boolean {
  if (saturation <= COLOURED) {
    return false;
  }
  if (hue <= SKIN_HUES.from || hue >= SKIN_HUES.to) {
    return true;
  }
  const gold = !!dye.gold && saturation > STRONG_GOLD;
  const leather = !!dye.leather && saturation > LEATHER.saturation && value < LEATHER.value;
  return gold || leather;
}

/** how much of a channel a full colour of this hue holds, 0 to 1; red sits at 0, green at 120 and blue at 240 degrees */
const channel = (hue: number, at: number): number => {
  const away = Math.abs(((hue - at + 540) % 360) - 180);
  return Math.min(1, Math.max(0, 2 - away / 60));
};

/** turn the cloth, blades and gems of a picture to a class's master colours, in place */
export function dyePixels(data: Uint8ClampedArray, dye: MasterDye): void {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      continue;
    }
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const most = Math.max(r, g, b);
    const spread = most - Math.min(r, g, b);
    const saturation = most ? spread / most : 0;
    const value = most / 255;
    if (dye.white !== undefined && saturation <= COLOURED && value > WHITE_CLOTH) {
      data[i] = value * cr(dye.white);
      data[i + 1] = value * cg(dye.white);
      data[i + 2] = value * cb(dye.white);
      continue;
    }
    const hue = spread ? hueOf(r, g, b, most, spread) : 0;
    if (!turns(hue, saturation, value, dye)) {
      continue;
    }
    const least = most - spread;
    const turned = (hue + dye.turn) % 360;
    data[i] = least + spread * channel(turned, 0);
    data[i + 1] = least + spread * channel(turned, 120);
    data[i + 2] = least + spread * channel(turned, 240);
  }
}
