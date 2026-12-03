import { PROC_LOOK } from "../../constants/effectLook";
import { glow, glowLine, hairline, place } from "../../engine/frame";
import type { Color } from "../../types/color";
import type { Effect } from "../../types/effect";
import { fxRng, game, lights } from "../state";

const ARC_STEPS = 5;
const ARC_JAG = 5;

export function pushArc(x0: number, y0: number, x1: number, y1: number, color: Color, core: Color): void {
  const points: [number, number][] = [[x0, y0]];
  for (let i = 1; i < ARC_STEPS; i++) {
    const u = i / ARC_STEPS;
    points.push([
      x0 + (x1 - x0) * u + fxRng.range(-ARC_JAG, ARC_JAG),
      y0 + (y1 - y0) * u + fxRng.range(-ARC_JAG, ARC_JAG),
    ]);
  }
  points.push([x1, y1]);
  let life = PROC_LOOK.arcLife;
  lights.add(x1, y1, PROC_LOOK.arcLight, color, PROC_LOOK.arcLightStrength, PROC_LOOK.arcLife);
  const arc: Effect = {
    update(dt) {
      life -= dt;
      return life > 0;
    },
    draw() {
      place();
      const a = life / PROC_LOOK.arcLife;
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1];
        const [bx, by] = points[i];
        glowLine(ax, ay, bx, by, 4, color, PROC_LOOK.arcGlow * a);
        hairline(ax, ay, bx, by, color, a);
        hairline(ax, ay - 0.5, bx, by - 0.5, core, a);
      }
    },
  };
  game.fx.push(arc);
}

export function pushEcho(x: number, y: number, color: Color): void {
  let life = PROC_LOOK.echoLife;
  const echo: Effect = {
    update(dt) {
      life -= dt;
      return life > 0;
    },
    draw() {
      place();
      const u = 1 - life / PROC_LOOK.echoLife;
      const r = 4 + u * 10;
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + u * 2;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r * 0.7;
        hairline(px, py, px + Math.cos(angle) * 2, py + Math.sin(angle) * 1.4, color, 1 - u);
      }
      glow(x, y, 10 + u * 8, color, PROC_LOOK.echoGlow * (1 - u));
    },
  };
  game.fx.push(echo);
}
