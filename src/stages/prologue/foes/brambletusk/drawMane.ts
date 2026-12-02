import type { SpriteCanvas } from "../../../../engine/sprite";
import { DAY_COLORS as DC } from "../../../../game/enemies/day/colors";
import { mix, WHITE } from "../../../../utils/color";
import type { BodyFrame, Pt } from "./frame";
import type { TuskPose } from "./pose";

const B = DC.bramble;

const BACK: readonly (readonly [number, number, number])[] = [
  [-13, -13, 8],
  [-5, -19, 6],
  [-4, -15, 10],
  [6, -20.5, 6.5],
  [6, -16, 10.5],
];

const MANE: readonly (readonly [number, number, number])[] = [
  [-17, 4, -0.95],
  [-14, 5, -0.85],
  [-10.5, 6, -0.75],
  [-7, 7.5, -0.65],
  [-3.5, 8.5, -0.55],
  [0, 9.5, -0.5],
  [3.5, 10, -0.42],
  [7, 10, -0.36],
  [10.5, 8, -0.3],
  [13.5, 5, -0.2],
];

const SNARES = [-12, -3, 6] as const;

export function backTop(x: number): number {
  let top = 0;
  for (const [cx, cy, r] of BACK) {
    const dx = x - cx;
    if (Math.abs(dx) >= r) continue;
    top = Math.min(top, cy - Math.sqrt(r * r - dx * dx));
  }
  return top;
}

function tendril(s: SpriteCanvas, f: BodyFrame, p: TuskPose, i: number): Pt {
  const [x, len, lean] = MANE[i];
  const y = backTop(x) + 1.5;
  const raise = 1 + 0.25 * p.bristle;
  const angle = lean * (1 - 0.45 * p.bristle) - (p.bristle < 0 ? 0.6 * -p.bristle : 0);
  const shake = Math.sin(i * 1.7 + p.maneShake * 3) * p.maneShake;
  const tx = x + Math.sin(angle) * len * raise + shake;
  const ty = y - Math.cos(angle) * len * raise;
  const [ax, ay] = f.at(x, y);
  const [bx, by] = f.at(tx, ty);
  s.taper(ax, ay, bx, by, 1.5, 0.4, B[1], i % 2 ? 0.6 : -0.6);
  return [bx, by];
}

function thornsOn(s: SpriteCanvas, f: BodyFrame, p: TuskPose, tips: readonly Pt[]): void {
  const tip = p.bristle >= 1 ? DC.thornTip : DC.thorn;
  MANE.forEach(([x], i) => {
    const [ax, ay] = f.at(x, backTop(x) + 1.5);
    const [bx, by] = tips[i];
    for (const u of [0.35, 0.65]) {
      const px = ax + (bx - ax) * u;
      const py = ay + (by - ay) * u;
      const side = (i + (u > 0.5 ? 1 : 0)) % 2 ? 1 : -1;
      s.set(px + side, py - 0.5, DC.thornShade);
      s.set(px + side * 1.5, py - 1, tip);
    }
    s.set(bx, by, DC.brambleLit);
    if (i % 3 === 1) {
      s.block(bx - 1, by + 1, B[3], 1);
      s.set(bx - 1, by + 1, DC.brambleLit);
    }
  });
}

export function drawMane(s: SpriteCanvas, f: BodyFrame, p: TuskPose): void {
  s.begin();
  const tips = MANE.map((_, i) => tendril(s, f, p, i));
  s.shadeEdges(B[1], B[2], B[0]);
  s.commit();
  s.begin();
  thornsOn(s, f, p, tips);
  s.commit(false);
}

export function drawSnares(s: SpriteCanvas, f: BodyFrame, p: TuskPose, time: number): void {
  if (p.tangle < 0.3) return;
  const hot = mix(DC.crackHot, WHITE, 0.5 + 0.5 * Math.sin(time * 8));
  const apexes: Pt[] = [];
  s.begin();
  for (const x of SNARES) {
    const ground: Pt = [x + 6 + p.lean, -0.5];
    const apex = f.at(x, backTop(x) - 2.5);
    const far = f.at(x - 5, backTop(x - 5) + 5);
    s.taper(ground[0], ground[1], apex[0], apex[1], 1.2, 0.9, B[2], -2);
    s.taper(apex[0], apex[1], far[0], far[1], 0.9, 0.5, B[2], -1);
    apexes.push(apex);
  }
  s.shadeEdges(B[2], DC.brambleLit, B[0]);
  s.commit();
  s.begin();
  SNARES.forEach((x, i) => {
    const [ax, ay] = apexes[i];
    s.set(ax - 1, ay - 1, DC.thorn);
    s.set(ax + 1.5, ay + 2, DC.thornTip);
    s.set(x + 5 + p.lean, -4, DC.thorn);
    s.set(ax, ay, (Math.floor(time * 6) + i) % 2 ? hot : DC.crackHot);
  });
  s.commit(false);
}
