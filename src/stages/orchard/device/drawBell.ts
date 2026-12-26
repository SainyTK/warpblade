import { disc, fleck, glow, hairline, line, polygon } from "../../../engine/frame";
import type { Color } from "../../../types/color";
import { mix, ramp, WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import { BONE_RAMP, GRAVE_RAMP } from "../colors";
import { BELL_HEIGHT, type GraveBell, restShare, swingOf } from "./bells";

const INK = 0x0c0814;
const PATINA = ramp(["#16201c", "#6a4a1c", "#b88434", "#ecc66c", "#fff6c8"]);
const COLD = ramp(["#101614", "#222e2a", "#36463e", "#52665a", "#74887a"]);
const [, SHADE, BONE, LIT] = BONE_RAMP;
const [, DEEP, GLOW, PALE] = GRAVE_RAMP;
const HANGS_AT = 33;
const MOUTH = 17;
const POSTS = { foot: 11, bow: 13, joints: 9 } as const;
const PROFILE: readonly (readonly [half: number, down: number])[] = [
  [2.2, 0.5],
  [5, 3],
  [6.2, 8],
  [7, 13],
  [9.4, 18],
];

const WARMTH = 0.35;

type Dot = readonly [number, number];

function drawPosts(x: number, y: number): void {
  for (const side of [-1, 1]) {
    let last: Dot = [x + side * POSTS.foot, y];
    for (let i = 1; i <= POSTS.joints; i++) {
      const u = i / POSTS.joints;
      const next: Dot = [x + side * POSTS.foot * Math.cos(u * 1.45) * (1 + 0.24 * Math.sin(u * 3)), y - 38 * u];
      line(last[0] - 1, last[1], next[0] - 1, next[1], INK);
      line(last[0] + 1, last[1], next[0] + 1, next[1], INK);
      line(last[0], last[1], next[0], next[1], i % 3 ? BONE : LIT);
      hairline(last[0] + side, last[1], next[0] + side, next[1], SHADE);
      last = next;
    }
    disc(x + side * POSTS.foot, y - 1, 2.6, INK, 1);
    disc(x + side * POSTS.foot, y - 1, 1.8, BONE, 1);
  }
  disc(x, y - 38, 3.8, INK, 1);
  disc(x, y - 38, 3, LIT, 1);
  fleck(x - 1.2, y - 38, INK);
  fleck(x + 1.2, y - 38, INK);
}

function drawBody(x: number, y: number, angle: number, metal: (back: number) => Color): void {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const at = (across: number, down: number): Dot => [
    x + across * cos + down * sin,
    y - HANGS_AT + down * cos - across * sin,
  ];
  const outline = (grow: number): Dot[] => [
    ...PROFILE.map(([half, down]) => at(-half - grow, down + (down > MOUTH ? grow : 0))),
    ...[...PROFILE].reverse().map(([half, down]) => at(half + grow, down + (down > MOUTH ? grow : 0))),
  ];
  const clapper = at(-sin * 6, 21);
  disc(clapper[0], clapper[1], 2.8, INK, 1);
  disc(clapper[0], clapper[1], 2, LIT, 1);
  polygon(outline(0.9), INK);
  polygon(outline(0), metal(2));
  polygon([at(3, 2), at(5.8, 8), at(8.8, 17.6), at(3, 17.6)], metal(1));
  polygon([at(-7, 16), at(-5.2, 7), at(-3, 3), at(-3.4, 16)], metal(3));
  for (const down of [6.5, 14.5]) {
    const half = down > 10 ? 7.4 : 5.6;
    hairline(...at(-half, down), ...at(half, down), metal(3));
  }
  hairline(...at(-9, 18), ...at(9, 18), metal(3));
  hairline(...at(-4, 4.5), ...at(-6, 14), metal(4));
}

export function drawBell(bell: GraveBell, t: number): void {
  const share = clamp(restShare(bell));
  const ready = share >= 1;
  const metal = (back: number): Color => (ready ? PATINA[back] : mix(COLD[back], PATINA[back], share * WARMTH));
  drawPosts(bell.x, bell.y);
  const breeze = ready ? Math.sin(t * 1.4 + bell.x) * 0.05 : 0;
  drawBody(bell.x, bell.y, swingOf(bell) + breeze, metal);
  const middle = bell.y - BELL_HEIGHT;
  if (ready) {
    glow(bell.x, middle, 22 + Math.sin(t * 2.4 + bell.x) * 3, GLOW, 0.4);
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.4 + i / 3) % 1;
      fleck(bell.x + Math.sin(t * 2 + i * 2.1) * 9, bell.y - 4 - u * 34, i ? PALE : WHITE, 1 - u);
    }
    return;
  }
  const lit = share * 16;
  hairline(bell.x - 8, bell.y - 1, bell.x + 8, bell.y - 1, DEEP);
  hairline(bell.x - 8, bell.y - 1, bell.x - 8 + lit, bell.y - 1, PALE);
}
