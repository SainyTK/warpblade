import { detailCanvas } from "../../../engine/sprite";
import type { Color, Ramp } from "../../../types/color";
import type { SpriteImage } from "../../../types/sprite";
import { hex, ramp } from "../../../utils/color";

const INK = hex("#0a0e18");
const MARBLE = ramp(["#2c4854", "#4c7480", "#86b0b0", "#cfeae0"]);
const CORAL = ramp(["#7c3048", "#c45868", "#f49a90"]);
const LIVE_BRONZE = ramp(["#5a3210", "#a8641c", "#e8a83c", "#ffe896"]);
const TARNISH = ramp(["#1c2c30", "#2c4a4a", "#44706a", "#6c988c"]);
const LIVE_MARK = hex("#8ffff0");
const DEAD_MARK = hex("#24403e");

const FRAME = { half: 15, tall: 50 } as const;
export const BELL_HANG = 42;
const BELL = { half: 9, tall: 21 } as const;

function post(c: ReturnType<typeof detailCanvas>, x: number): void {
  c.begin();
  c.block(x - 2, -41, MARBLE[1], 4, 41);
  c.shadeEdges(MARBLE[1], MARBLE[3], MARBLE[0], 2);
  c.hairline(x, -38, x, -4, MARBLE[0]);
  c.commit();
  c.begin();
  c.block(x - 4, -4, MARBLE[1], 8, 4);
  c.block(x - 3, -43, MARBLE[1], 6, 3);
  c.shadeEdges(MARBLE[1], MARBLE[3], MARBLE[0], 1);
  c.commit();
}

function branch(c: ReturnType<typeof detailCanvas>, x: number, y: number, lean: number): void {
  c.begin();
  c.taper(x, y, x + lean * 5, y - 11, 1.6, 0.7, CORAL[1], lean);
  c.taper(x + lean * 2, y - 5, x + lean * 8, y - 7, 1.1, 0.5, CORAL[1]);
  c.taper(x + lean, y - 3, x - lean * 3, y - 8, 1.1, 0.5, CORAL[1]);
  c.shadeEdges(CORAL[1], CORAL[2], CORAL[0], 1);
  c.commit();
}

function buildFrame(): SpriteImage {
  const c = detailCanvas(FRAME.half * 2 + 12, FRAME.tall + 8, FRAME.half + 6, FRAME.tall + 4);
  c.clear();
  post(c, -13);
  post(c, 13);
  c.begin();
  c.taper(-17, -43, 0, -47, 1.6, 2.4, MARBLE[2], 1);
  c.taper(17, -43, 0, -47, 1.6, 2.4, MARBLE[2], -1);
  c.shadeEdges(MARBLE[2], MARBLE[3], MARBLE[0], 1);
  c.commit();
  c.begin();
  c.dot(0, -48, 3, MARBLE[3]);
  c.shadeEdges(MARBLE[3], hex("#ffffff"), MARBLE[1], 1);
  c.commit();
  branch(c, 15, -1, 1);
  branch(c, -16, -14, -1);
  c.outline(INK);
  return c.snapshot();
}

function buildBell(metal: Ramp, mark: Color): SpriteImage {
  const c = detailCanvas(BELL.half * 2 + 8, BELL.tall + 10, BELL.half + 4, 3);
  c.clear();
  c.begin();
  c.dot(0, BELL.tall + 1.5, 2, metal[0]);
  c.commit();
  c.begin();
  c.poly(
    [
      [-2.5, 1],
      [2.5, 1],
      [5.5, 4],
      [6.5, 13],
      [9, 19],
      [9, 21],
      [-9, 21],
      [-9, 19],
      [-6.5, 13],
      [-5.5, 4],
    ],
    metal[1],
  );
  c.shadeEdges(metal[1], metal[3], metal[0], 3);
  c.poly(
    [
      [-4, 4],
      [-1.5, 4],
      [-2.5, 18],
      [-6, 18],
    ],
    metal[2],
  );
  c.hairline(-3, 5, -4.5, 17, metal[3]);
  c.hairline(-8.5, 18.5, 8.5, 18.5, metal[0]);
  c.hairline(-6, 6.5, 6, 6.5, metal[0]);
  c.commit();
  c.begin();
  c.hairline(0, 9, 0, 16, mark);
  c.hairline(-2, 9, -2, 13, mark);
  c.hairline(2, 9, 2, 13, mark);
  c.hairline(-2, 13, 2, 13, mark);
  c.commit(false);
  c.outline(INK);
  return c.snapshot();
}

export interface BellSprites {
  frame: SpriteImage;
  live: SpriteImage;
  spent: SpriteImage;
}

let built: BellSprites | null = null;

export function bellSprites(): BellSprites {
  built ??= {
    frame: buildFrame(),
    live: buildBell(LIVE_BRONZE, LIVE_MARK),
    spent: buildBell(TARNISH, DEAD_MARK),
  };
  return built;
}
