import { hex, mix } from "../../utils/color";
import type { PixelCanvas } from "./pixelCanvas";

const INK = hex("#0a0612");
const FILL = hex("#15122a");
const MIST = hex("#9a94c4");
const CRYSTAL = hex("#7fe3ff");
const WHITE = hex("#ffffff");
export function drawStickBase(canvas: PixelCanvas): void {
  const R = canvas.size / 2;
  canvas.clear();
  canvas.each((x, y, r) => {
    if (r > R) return;
    if (r > R - 1) return canvas.put(x, y, INK, 0.75);
    if (r > R - 2) return canvas.put(x, y, MIST, 0.6);
    if (r > R - 3) return canvas.put(x, y, INK, 0.5);
    canvas.put(x, y, FILL, 0.35);
  });
  const c = Math.floor(R);
  for (let i = 0; i < 3; i++)
    for (let k = -i - 1; k <= i; k++) {
      canvas.put(c + k, 4 + i, MIST, 0.8);
      canvas.put(c + k, canvas.size - 5 - i, MIST, 0.8);
    }
  canvas.flush();
}

export function drawStickKnob(canvas: PixelCanvas): void {
  const R = canvas.size / 2;
  const body = CRYSTAL;
  canvas.clear();
  canvas.each((x, y, r, angle) => {
    if (r > R) return;
    if (r > R - 1) return canvas.put(x, y, INK, 0.9);
    const lit = r > R - 2.5 && (angle > 0.625 || angle < 0.125);
    const deep = r > R - 2.5 && angle > 0.125 && angle < 0.625;
    const color = lit ? mix(body, WHITE, 0.55) : deep ? mix(body, INK, 0.45) : mix(body, FILL, 0.25);
    canvas.put(x, y, color, 0.85);
  });
  canvas.flush();
}
