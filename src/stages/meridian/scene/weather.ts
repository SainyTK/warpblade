import { GROUND, H, W } from "../../../constants/stage";
import { disc, fleck, px } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { BRASS, STEAM } from "../inks";

const EMBERS = 22;
const WISPS = { count: 5, wide: 90, tall: 26 } as const;

const around = (v: number, span: number): number => ((v % span) + span) % span;

function embers(t: number): void {
  for (let i = 0; i < EMBERS; i++) {
    const age = around(t * (9 + (i % 6) * 3) + grain(i, 2) * H, H + 10);
    const x = around(grain(i, 1) * W + Math.sin(t * 0.8 + i) * 8 + t * 5, W);
    const heat = 1 - age / (H + 10);
    const c = BRASS[i % 3 ? 3 : 4];
    if (i % 5) {
      fleck(x, H - age, c, heat);
    } else {
      px(x, H - age, c, heat * 0.8);
    }
  }
}

function steam(t: number): void {
  for (let i = 0; i < WISPS.count; i++) {
    const u = around(t * 0.07 + i / WISPS.count, 1);
    const x = around(grain(i, 4) * W + t * 6, W + WISPS.wide) - WISPS.wide / 2;
    for (let puff = 0; puff < 4; puff++) {
      disc(
        x + (puff - 1.5) * 11 + Math.sin(t + puff + i) * 3,
        GROUND - 2 - u * WISPS.tall - grain(puff, i) * 5,
        5 + u * 7,
        STEAM[2],
        0.09 * Math.sin(u * Math.PI),
      );
    }
  }
}

export function drawSoot(t: number): void {
  embers(t);
  steam(t);
}
