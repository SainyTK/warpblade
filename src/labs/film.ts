import { FILM } from "./constants";
import type { LabPlayer } from "./labPlayer";
import type { Demo } from "./types";

export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

const WHOLE: Crop = { x: 0, y: 0, w: 640, h: 360 };

export function filmDemo(
  player: LabPlayer,
  canvas: HTMLCanvasElement,
  demo: Demo,
  moments: readonly number[],
  crop: Crop = WHOLE,
): string {
  const rows = Math.ceil(moments.length / FILM.columns);
  const strip = document.createElement("canvas");
  strip.width = FILM.width * FILM.columns;
  strip.height = (FILM.height + 14) * rows;
  const ctx = strip.getContext("2d");
  if (!ctx) {
    return "";
  }
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, strip.width, strip.height);
  ctx.imageSmoothingEnabled = false;
  ctx.font = "11px monospace";
  const loop = player.settings.loop;
  player.settings.loop = false;
  player.play(demo);
  let now = 0;
  moments.forEach((moment, i) => {
    player.step(Math.max(0, moment - now));
    now = moment;
    const x = (i % FILM.columns) * FILM.width;
    const y = Math.floor(i / FILM.columns) * (FILM.height + 14);
    ctx.drawImage(canvas, crop.x, crop.y, crop.w, crop.h, x, y + 14, FILM.width, FILM.height);
    ctx.fillStyle = "#ff0";
    ctx.fillText(`${demo.name} ${Math.round(moment * 1000)} ms`, x + 4, y + 11);
  });
  player.settings.loop = loop;
  return strip.toDataURL("image/png");
}
