import { disc, fleck, glowLine, hairline, place } from "../../../engine/frame";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { clamp } from "../../../utils/math";
import { PEARL, TIDE } from "../colors";

interface OpenGate {
  x: number;
  half: number;
  floor: number;
  seconds: number;
}

const ARCH = { tall: 40, opens: 0.18, lingers: 0.3, pearl: 3, motes: 7, moteRise: 34, segments: 14 } as const;

function drawArch({ x, half, floor }: OpenGate, shown: number): void {
  const spring = floor - ARCH.tall * shown;
  for (const side of [-1, 1]) {
    for (const inset of [0, 0.5, 1.5]) {
      hairline(x + side * (half - inset), floor, x + side * (half - inset), spring, TIDE[inset > 1 ? 1 : 3], 0.95);
    }
    glowLine(x + side * half, floor, x + side * half, spring, 7, TIDE[2], 0.5 * shown);
  }
  for (let i = 0; i < ARCH.segments; i++) {
    const from = Math.PI * (i / ARCH.segments);
    const to = Math.PI * ((i + 1) / ARCH.segments);
    const rise = half * 0.55 * shown;
    hairline(
      x - Math.cos(from) * half,
      spring - Math.sin(from) * rise,
      x - Math.cos(to) * half,
      spring - Math.sin(to) * rise,
      TIDE[3],
    );
  }
  disc(x, spring - half * 0.55 * shown, ARCH.pearl + 0.8, PEARL[0], 1);
  disc(x, spring - half * 0.55 * shown, ARCH.pearl, PEARL[3], 1);
  fleck(x - 1, spring - half * 0.55 * shown - 1, WHITE);
}

export function showOpenGate(warden: Enemy, gate: OpenGate): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return warden.hp > 0 && warden.duel.broken <= 0 && t < gate.seconds + ARCH.lingers;
    },
    draw() {},
    drawBack() {
      place();
      const shown = clamp(t / ARCH.opens) * clamp((gate.seconds + ARCH.lingers - t) / ARCH.lingers);
      drawArch(gate, shown);
      hairline(gate.x - gate.half + 1, gate.floor, gate.x + gate.half - 1, gate.floor, TIDE[4], shown);
      glowLine(gate.x, gate.floor, gate.x, gate.floor - ARCH.tall, gate.half, TIDE[3], 0.55 * shown);
      for (let i = 0; i < ARCH.motes; i++) {
        const rise = (t * 0.9 + grain(i, 4)) % 1;
        const across = (grain(i, 8) - 0.5) * gate.half * 1.6;
        fleck(gate.x + across, gate.floor - rise * ARCH.moteRise, TIDE[4], (1 - rise) * shown);
      }
    },
  });
}
