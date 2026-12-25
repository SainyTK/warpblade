import { Cutout } from "../../../scene/cutout";
import type { PlatePaint } from "../../../scene/platePaint";
import { scale } from "../../../utils/color";
import { SKYWAY_COLORS as S } from "./palette";

const LINES = [
  { from: -10, to: 210, sag: 20 },
  { from: 300, to: 560, sag: 24 },
] as const;
const PENNANTS = 7;
const PUFFS = [
  { x: 60, tall: 15 },
  { x: 214, tall: 11 },
  { x: 356, tall: 17 },
  { x: 470, tall: 12 },
  { x: 590, tall: 14 },
] as const;

export function paintSkywayFront(sheet: PlatePaint): void {
  const c = new Cutout(sheet);
  const dark = scale(S.deck[0], 0.45);
  const cloth = scale(S.banner[0], 0.7);
  for (const l of LINES) {
    const at = (u: number): number => 2 + Math.sin(u * Math.PI) * l.sag;
    c.column(
      l.from,
      l.to,
      (x) => at((x - l.from) / (l.to - l.from)),
      (x) => at((x - l.from) / (l.to - l.from)) + 1,
      dark,
    );
    for (let i = 1; i <= PENNANTS; i++) {
      const u = i / (PENNANTS + 1);
      const x = l.from + (l.to - l.from) * u;
      c.poly(
        [
          [x - 5, at(u)],
          [x + 5, at(u)],
          [x + 1.5 - (i % 3) * 1.5, at(u) + 11],
        ],
        i % 2 ? cloth : dark,
      );
    }
  }
  const cloud = scale(S.cloudSea[0], 0.55);
  for (const p of PUFFS)
    for (let i = -3; i <= 3; i++) c.oval(p.x + i * 9, 184 + Math.abs(i) * 1.6, 11, p.tall - Math.abs(i), cloud);
}
