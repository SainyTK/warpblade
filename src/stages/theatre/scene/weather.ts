import { H, W } from "../../../constants/stage";
import { fleck, polygon } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { LIMELIGHT } from "../inks";

const DUST = { motes: 34, fall: 5, drift: 7 } as const;
const SHEETS = { count: 4, fall: 13, span: 260, half: 2.6 } as const;
const PAPER = 0xe8dcc0;
const PAPER_SHADE = 0xa89478;

const around = (v: number, span: number): number => ((v % span) + span) % span;

function dust(t: number): void {
  for (let i = 0; i < DUST.motes; i++) {
    const y = around(grain(i, 5) * H + t * DUST.fall * (0.5 + grain(i, 8)), H);
    const x = around(grain(i, 6) * W + Math.sin(t * 0.5 + i) * DUST.drift + t * 2, W);
    const shine = 0.3 + 0.4 * Math.sin(t * 1.6 + i * 2);
    fleck(x, y, LIMELIGHT[i % 3 ? 2 : 4], shine);
  }
}

function sheets(t: number): void {
  for (let i = 0; i < SHEETS.count; i++) {
    const y = around(grain(i, 12) * SHEETS.span + t * SHEETS.fall, SHEETS.span) - 20;
    const x = around(grain(i, 13) * W + Math.sin(t * 0.9 + i * 2) * 26, W);
    const turn = Math.sin(t * 1.7 + i);
    const [dx, dy] = [SHEETS.half * Math.cos(turn), SHEETS.half * 0.6 * Math.sin(turn * 2)];
    polygon(
      [
        [x - dx, y - 2 - dy],
        [x + dx, y - 2 + dy],
        [x + dx, y + 2 + dy],
        [x - dx, y + 2 - dy],
      ],
      turn > 0 ? PAPER : PAPER_SHADE,
    );
  }
}

export function drawDust(t: number): void {
  dust(t);
  sheets(t);
}
