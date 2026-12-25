import type { SpriteImage } from "../../types/sprite";
import type { ButtonLook } from "../../types/touch";
import { hex, mix, scale } from "../../utils/color";
import type { PixelCanvas } from "./pixelCanvas";

const INK = hex("#0a0612");
const FILL = hex("#15122a");
const GLOW = hex("#e8e6f6");
const RIM = 2.2;
const LIT_RIM = 3.2;

export function drawButtonFace(canvas: PixelCanvas, look: ButtonLook, icon: SpriteImage | null): void {
  const R = canvas.size / 2;
  const rim = look.lit ? mix(look.accent, GLOW, 0.45) : look.ready ? look.accent : mix(look.accent, INK, 0.55);
  const rimWidth = look.lit ? LIT_RIM : RIM;
  const face = look.pressed ? mix(look.accent, FILL, 0.55) : look.lit ? mix(look.accent, FILL, 0.7) : FILL;
  const faceAlpha = look.pressed ? 0.78 : 0.5;
  canvas.clear();
  canvas.each((x, y, r, angle) => {
    if (r > R) return;
    if (r > R - 1) return canvas.put(x, y, INK, 0.9);
    if (r > R - rimWidth) return canvas.put(x, y, rim, 0.95);
    const lit = look.pressed ? angle > 0.125 && angle < 0.625 : angle > 0.625 || angle < 0.125;
    const bevel = r > R - rimWidth - 1.2 && lit;
    canvas.put(x, y, bevel ? mix(face, GLOW, 0.22) : face, bevel ? faceAlpha + 0.12 : faceAlpha);
  });
  const dim = !look.ready;
  if (icon) canvas.sprite(icon, look.pressed ? 1 : 0, (c) => (dim ? mix(scale(c, 0.55), INK, 0.25) : c));
  canvas.flush();
}
