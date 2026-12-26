import { hex, mix, ramp, scale } from "../utils/color";
import type { ScenePalette } from "./eras/sceneDef";

export interface PaintedPalette {
  sky: readonly [string, string, string, string, string, string];
  floor: { lip: string; edge: string; top: string; stone: string; mortar: string };
  growth: { moss: string; tip: string; vine: string };
  light: string;
  mist: string;
}

export function paintedPalette(from: PaintedPalette): ScenePalette {
  const sky = ramp([...from.sky]);
  const { floor, growth } = from;
  const stone = hex(floor.stone);
  const mortar = hex(floor.mortar);
  const light = hex(from.light);
  const far = mix(sky[2], stone, 0.35);
  return {
    sky,
    starDim: sky[3],
    starBright: light,
    ridgeTop: mix(far, light, 0.2),
    ridge: far,
    towerRim: mix(stone, light, 0.35),
    towerTop: hex(floor.top),
    tower: scale(stone, 0.7),
    windowLit: light,
    windowLow: scale(light, 0.6),
    windowDark: mortar,
    groundLip: hex(floor.lip),
    groundEdge: hex(floor.edge),
    stone,
    stoneTop: hex(floor.top),
    mortar,
    moss: hex(growth.moss),
    mossTip: hex(growth.tip),
    vine: hex(growth.vine),
    slabLip: hex(floor.lip),
    slabEdge: hex(floor.edge),
    slab: mix(stone, hex(floor.top), 0.35),
    slabUnder: scale(mortar, 0.8),
    ironLip: hex(floor.edge),
    iron: stone,
    ironEdge: mortar,
    mist: hex(from.mist),
  };
}
