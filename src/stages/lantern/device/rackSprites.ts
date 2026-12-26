import { detailCanvas, type SpriteCanvas } from "../../../engine/sprite";
import type { Ramp } from "../../../types/color";
import type { SpriteImage } from "../../../types/sprite";
import { hex, ramp } from "../../../utils/color";
import { ROCKET_RAMPS, TUBE_MOUTH, TUBE_X } from "./tubes";

const INK = hex("#140a10");
const WOOD = ramp(["#4a2414", "#8a4a24", "#c07a3c", "#f0b468"]);
const BAMBOO = ramp(["#5a4a1c", "#a08a34", "#d4c060", "#f8eca0"]);
const ROPE = hex("#e8dcc0");
const MOUTH = hex("#1c1014");

const RACK = { half: 17, tall: 40, foot: 14 } as const;

function plank(c: SpriteCanvas, x: number, y: number, wide: number, tall: number): void {
  c.begin();
  c.block(x, y, WOOD[1], wide, tall);
  c.shadeEdges(WOOD[1], WOOD[3], WOOD[0], 1);
  c.commit();
}

function tube(c: SpriteCanvas, x: number): void {
  c.begin();
  c.block(x - 2.5, -TUBE_MOUTH, BAMBOO[1], 5, TUBE_MOUTH - 4);
  c.shadeEdges(BAMBOO[1], BAMBOO[3], BAMBOO[0], 2);
  c.hairline(x - 2.5, -17, x + 2, -17, BAMBOO[0]);
  c.hairline(x - 2.5, -10, x + 2, -10, BAMBOO[0]);
  c.commit();
  c.begin();
  c.block(x - 1.5, -TUBE_MOUTH, MOUTH, 3, 1.5);
  c.commit(false);
}

function buildRack(): SpriteImage {
  const c = detailCanvas(RACK.half * 2 + 6, RACK.tall, RACK.half + 3, RACK.tall - 3);
  c.clear();
  for (const x of TUBE_X) {
    tube(c, x);
  }
  plank(c, -RACK.half + 1, -20, RACK.half * 2 - 2, 3);
  plank(c, -RACK.half + 1, -8, RACK.half * 2 - 2, 3.5);
  plank(c, -RACK.foot - 1, -23, 3, 23);
  plank(c, RACK.foot - 2, -23, 3, 23);
  c.begin();
  for (const x of [-RACK.foot + 0.5, RACK.foot - 0.5]) {
    c.hairline(x - 2, -20, x + 2, -17.5, ROPE);
    c.hairline(x - 2, -17.5, x + 2, -20, ROPE);
  }
  c.commit(false);
  c.outline(INK);
  return c.snapshot();
}

function buildRocket(paint: Ramp): SpriteImage {
  const c = detailCanvas(10, 18, 5, 16);
  c.clear();
  c.begin();
  c.block(-2, -8, paint[1], 4, 8);
  c.shadeEdges(paint[1], paint[2], paint[0], 1);
  c.hairline(-2, -5, 1.5, -5, paint[3]);
  c.commit();
  c.begin();
  c.poly(
    [
      [-3, -8],
      [0, -13],
      [3, -8],
    ],
    paint[2],
  );
  c.shadeEdges(paint[2], paint[3], paint[1], 1);
  c.commit();
  c.outline(INK);
  return c.snapshot();
}

export interface RackSprites {
  rack: SpriteImage;
  rockets: readonly SpriteImage[];
}

let built: RackSprites | null = null;

export function rackSprites(): RackSprites {
  built ??= { rack: buildRack(), rockets: ROCKET_RAMPS.map(buildRocket) };
  return built;
}
