import { detailCanvas, type SpriteCanvas } from "../../../engine/sprite";
import type { Enemy } from "../../../types/enemy";
import type { PaintedFoe } from "../../../types/foeMoves";
import type { SpriteImage } from "../../../types/sprite";
import { mix, scale, WHITE } from "../../../utils/color";

const INK = 0x0c0814;
const PAD = 4;

export function standIn(foe: PaintedFoe): (e: Enemy) => SpriteImage {
  const { half, tall } = foe.body;
  const floats = foe.gait.style === "float";
  let canvas: SpriteCanvas | null = null;
  return (e) => {
    canvas ??= detailCanvas(half * 2 + PAD * 2, tall + PAD * 2, half + PAD, (floats ? tall / 2 : tall) + PAD);
    const middle = floats ? 0 : -tall / 2;
    const lean = e.state === "wind" ? -2 : e.state === "swipe" ? 3 : 0;
    canvas.clear();
    canvas.begin();
    canvas.stroke(0, middle + tall / 2 - half, lean, middle - tall / 2 + half, half * 0.9, scale(foe.light, 0.4));
    canvas.shadeEdges(scale(foe.light, 0.4), scale(foe.light, 0.7), scale(foe.light, 0.2), 2);
    canvas.commit();
    canvas.begin();
    canvas.block(half * 0.3 + lean, middle - tall * 0.2, mix(foe.light, WHITE, 0.6), 2, 2);
    canvas.commit(false);
    canvas.outline(INK);
    return canvas;
  };
}
