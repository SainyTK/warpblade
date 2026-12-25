import { BELOW_RIFT_DISTANCE, CRYSTAL, SKY_RIFT_DISTANCE } from "../constants/defense";
import { PAL } from "../constants/palette";
import { GROUND, W } from "../constants/stage";
import { drawText } from "../engine/font";
import { place, polygon } from "../engine/frame";
import { crystalView, nextSides, openSides, reviveLeft } from "../game/adventure";
import { game, hero } from "../game/state";
import type { Color } from "../types/color";
import type { DefenseSide } from "../types/defense";
import { hex } from "../utils/color";
import { hudReach } from "./hudReach";

const EDGE = 5;
const CHEVRON = { half: 5, depth: 4 } as const;
const GEM = { half: 3 } as const;
const SIDE_Y = GROUND - 26;
const CRYSTAL_Y = GROUND - CRYSTAL.floatY - CRYSTAL.height / 2;
const STRUCK_ALERT_SECONDS = 1;
const OUTLINE = hex("#0c0a18");
const REVIVE_LIFT = 44;
const TRAIL = 5;
const LEAD_ALPHA = 0.85;
const TRAIL_ALPHA = 0.5;
const SIDE_X = EDGE + CHEVRON.depth;
const BAND_INSET = SIDE_X + TRAIL + 12;
const SKY_TOP = { gap: 3, least: 6 } as const;
const BELOW_LIFT = 2;
const skyBand = (SKY_RIFT_DISTANCE.near + SKY_RIFT_DISTANCE.far) / 2;
const belowBand = (BELOW_RIFT_DISTANCE.near + BELOW_RIFT_DISTANCE.far) / 2;

function chevron(x: number, y: number, wx: number, wy: number, c: Color, a: number): void {
  const at = (along: number, across: number): [number, number] => [
    x + wx * along - wy * across,
    y + wy * along + wx * across,
  ];
  polygon([at(0, -CHEVRON.half), at(CHEVRON.depth, 0), at(0, CHEVRON.half), at(1.5, 0)], c, a);
}

function chevronPair(x: number, y: number, wx: number, wy: number, c: Color): void {
  chevron(x, y, wx, wy, c, LEAD_ALPHA);
  chevron(x - wx * TRAIL, y - wy * TRAIL, wx, wy, c, TRAIL_ALPHA);
}

function crystalPointer(cameraX: number): void {
  const view = crystalView();
  if (!view || view.shattered) return;
  const sx = view.x - cameraX;
  if (sx >= 0 && sx <= W) return;
  const way = sx < 0 ? -1 : 1;
  const x = way < 0 ? EDGE : W - EDGE;
  const struck = game.t - Math.max(view.struckAt, view.siegeAt) < STRUCK_ALERT_SECONDS;
  const blink = struck && Math.floor(game.t * 8) % 2 === 0;
  const color = view.low || blink ? PAL.heart[3] : PAL.crystal[4];
  chevron(x - way * CHEVRON.depth, CRYSTAL_Y, way, 0, color, 1);
  gem(x - way * 12, CRYSTAL_Y, color);
}

function gem(x: number, y: number, c: Color): void {
  polygon(
    [
      [x, y - GEM.half * 2],
      [x + GEM.half, y],
      [x, y + GEM.half * 2],
      [x - GEM.half, y],
    ],
    OUTLINE,
  );
  polygon(
    [
      [x, y - GEM.half * 2 + 1],
      [x + GEM.half - 1, y],
      [x, y + GEM.half * 2 - 1],
      [x - GEM.half + 1, y],
    ],
    c,
  );
}

const bandX = (sx: number): number => Math.min(W - BAND_INSET, Math.max(BAND_INSET, Math.round(sx)));

function bandMarks(crystalX: number, reach: number, y: number, wy: number, c: Color): void {
  const xs = new Set([bandX(crystalX - reach), bandX(crystalX + reach)]);
  for (const x of xs) chevronPair(x, y, 0, wy, c);
}

function sideMark(side: DefenseSide, crystalX: number, c: Color): void {
  if (side === "west") return chevronPair(SIDE_X, SIDE_Y + 14, -1, 0, c);
  if (side === "east") return chevronPair(W - SIDE_X, SIDE_Y + 14, 1, 0, c);
  if (side === "sky") {
    const top = Math.max(SKY_TOP.least, hudReach() + SKY_TOP.gap);
    return bandMarks(crystalX, skyBand, top + TRAIL, 1, c);
  }
  bandMarks(crystalX, belowBand, GROUND - BELOW_LIFT - TRAIL, -1, c);
}

function sideChevrons(cameraX: number): void {
  const view = crystalView();
  if (!view) return;
  const coming = nextSides();
  const blink = Math.floor(game.t * 4) % 2 === 0;
  for (const side of new Set([...openSides(), ...coming])) {
    const warning = coming.includes(side) && !openSides().includes(side);
    if (warning && !blink) continue;
    sideMark(side, view.x - cameraX, warning ? PAL.heart[4] : PAL.heart[3]);
  }
}

export function drawReviveCountdown(): void {
  const left = reviveLeft();
  if (left === null) return;
  place();
  drawText(`${Math.ceil(left)}`, hero.x, hero.y - REVIVE_LIFT, PAL.crystal[4], OUTLINE, 2);
}

export function drawDefenseMarks(cameraX: number): void {
  if (!crystalView()) return;
  place();
  sideChevrons(cameraX);
  crystalPointer(cameraX);
}
