import { PLATE_FW } from "../../../constants/depth";
import { GROUND, RES } from "../../../constants/stage";
import { fleck, glow, px } from "../../../engine/frame";
import type { PlatePaint } from "../../../scene/platePaint";
import { SCENE } from "./palette";
import { CANDLES, STACKS, stackArt } from "./stackArt";

const CANDLE_GLOW = { radius: 22, most: 0.26 } as const;

export function paintStacks(paint: PlatePaint): void {
  const art = stackArt();
  for (let iy = 0; iy < GROUND * RES; iy++)
    for (let ix = 0; ix < PLATE_FW; ix++) {
      const c = art[Math.floor(iy / RES) * STACKS.width + Math.floor(ix / RES)];
      if (c) paint.put(ix, iy, c);
    }
}

export function drawCandles(t: number): void {
  for (const candle of CANDLES) {
    const x = candle.x;
    const flicker = Math.sin(t * 9 + candle.phase) * 0.5 + Math.sin(t * 23 + candle.phase * 2) * 0.3;
    const lean = Math.sin(t * 1.3 + candle.phase) * 0.5;
    px(x, candle.y, SCENE.flameEdge);
    fleck(x + 0.5 + lean, candle.y - 0.5, SCENE.flame);
    fleck(x + 0.5 + lean, candle.y - 1, flicker > 0 ? SCENE.flame : SCENE.flameEdge);
    fleck(x + lean * 1.5, candle.y - 1.5, SCENE.candleWater, 0.7);
    glow(x + 0.5, candle.y - 1, CANDLE_GLOW.radius, SCENE.candleWater, CANDLE_GLOW.most * (0.85 + flicker * 0.15));
    glow(x + 0.5, candle.y - 1, 7, SCENE.candleGlow, 0.35);
  }
}
