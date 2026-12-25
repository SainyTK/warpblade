import { W } from "../constants/stage";
import { glowLine, haze, place } from "../engine/frame";
import type { Color } from "../types/color";
import { grain } from "../utils/grain";

export interface FogBank {
  y: number;
  deep: number;
  count: number;
  strength: number;
  drift: number;
}

const BANK = { least: 46, spread: 46 } as const;

export function drawFogBank(bank: FogBank, tint: Color, scrolled: number, t: number): void {
  place();
  const span = W + (BANK.least + BANK.spread) * 2;
  for (let i = 0; i < bank.count; i++) {
    const wide = BANK.least + BANK.spread * grain(i, bank.y);
    const at = (i / bank.count + grain(i, 5) * 0.12) * span + t * bank.drift * (0.7 + grain(i, 7) * 0.6) - scrolled;
    const x = (((at % span) + span) % span) - BANK.least - BANK.spread;
    const y = bank.y + Math.sin(t * 0.3 + i * 1.7) * 2 + (grain(i, 9) - 0.5) * bank.deep;
    haze(x, y, wide, bank.deep, tint, bank.strength * (0.7 + grain(i, 11) * 0.5));
  }
}

export interface Shaft {
  x: number;
  y: number;
  lean: number;
  reach: number;
  wide: number;
}

export function drawShafts(shafts: readonly Shaft[], tint: Color, strength: number, t: number): void {
  for (const s of shafts) {
    const breath = 0.72 + 0.28 * Math.sin(t * 0.5 + s.x);
    glowLine(s.x, s.y, s.x + s.lean * s.reach, s.y + s.reach, s.wide, tint, strength * breath);
  }
}
