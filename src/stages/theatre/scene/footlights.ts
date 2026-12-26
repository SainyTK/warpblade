import { GROUND, W } from "../../../constants/stage";
import { disc, glow, glowLine, place, polygon, viewX } from "../../../engine/frame";
import { grain } from "../../../utils/grain";
import { LIMELIGHT } from "../inks";

const SHELL = { every: 52, half: 5, tall: 5, throw: 30 } as const;

function shell(x: number, lit: number): void {
  polygon(
    [
      [x - SHELL.half - 0.8, GROUND + 1],
      [x - SHELL.half * 0.7, GROUND - SHELL.tall * 0.8],
      [x, GROUND - SHELL.tall - 0.8],
      [x + SHELL.half * 0.7, GROUND - SHELL.tall * 0.8],
      [x + SHELL.half + 0.8, GROUND + 1],
    ],
    LIMELIGHT[0],
  );
  for (const u of [-0.6, -0.2, 0.2, 0.6]) {
    polygon(
      [
        [x + u * 3, GROUND + 1],
        [x + (u - 0.17) * SHELL.half * 1.5, GROUND - SHELL.tall * (1 - Math.abs(u) * 0.4)],
        [x + (u + 0.17) * SHELL.half * 1.5, GROUND - SHELL.tall * (1 - Math.abs(u) * 0.4)],
      ],
      LIMELIGHT[u < 0 ? 2 : 1],
    );
  }
  disc(x, GROUND - 0.5, 1.8, LIMELIGHT[4], 0.6 + 0.4 * lit);
}

export function drawFootlights(t: number): void {
  const from = viewX();
  place(-from);
  const first = Math.floor((from - SHELL.half) / SHELL.every);
  for (let n = first; n * SHELL.every < from + W + SHELL.every; n++) {
    const x = n * SHELL.every + SHELL.every / 2;
    const flicker = 0.5 + 0.5 * Math.sin(t * (5 + grain(n, 3) * 4) + n * 1.7);
    shell(x, flicker);
    glow(x, GROUND - 4, 16, LIMELIGHT[2], 0.3 + 0.1 * flicker);
    glowLine(x, GROUND - 4, x, GROUND - SHELL.throw, 12, LIMELIGHT[2], 0.08 + 0.04 * flicker);
  }
  place();
}
