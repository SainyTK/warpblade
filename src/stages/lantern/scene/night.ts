import { H, W } from "../../../constants/stage";
import { disc, fleck, glow, hairline } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import { hex, ramp } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const LAMP_GLOW = hex("#ff9a48");
const SKY_LAMP = { paper: hex("#f08a58"), hot: hex("#ffe0a0") } as const;

const STREET_LAMPS = [
  [7, 105, 13],
  [153, 92, 13],
  [246, 93, 13],
  [407, 122, 12],
  [495, 121, 12],
  [508, 17, 11],
  [569, 7, 10],
  [599, 20, 10],
  [117, 125, 10],
] as const;
const STRING_LAMPS = [
  [45, 18],
  [57, 19],
  [94, 30],
  [109, 37],
  [123, 41],
  [280, 69],
  [291, 66],
  [303, 60],
  [314, 55],
  [341, 40],
  [351, 48],
  [364, 52],
  [377, 58],
  [390, 59],
  [402, 58],
  [414, 52],
] as const;

export function drawLampGlow(t: number): void {
  for (const [x, y, reach] of STREET_LAMPS) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 3.1 + x) * Math.sin(t * 7.3 + y);
    glow(x, y, reach, LAMP_GLOW, 0.34 * flicker);
  }
  for (const [x, y] of STRING_LAMPS) {
    glow(x, y, 6, LAMP_GLOW, 0.24 + 0.07 * Math.sin(t * 2.3 + x));
  }
}

const SHELLS: readonly Ramp[] = [
  ramp(["#6c2030", "#c8505c", "#ffb48c"]),
  ramp(["#6c4c18", "#d89c40", "#ffe49c"]),
  ramp(["#2c3c7c", "#5c80d8", "#b4d4ff"]),
];
const SHOW = { every: 5.2, lasts: 2.6, rays: 20, rings: 3, reach: 24, sag: 12, light: 0.8 } as const;
const STANDS = [
  { x: 62, y: 34, after: 0 },
  { x: 228, y: 26, after: 1.9 },
  { x: 150, y: 48, after: 3.4 },
] as const;

export function drawFarFireworks(t: number): void {
  STANDS.forEach(({ x, y, after }, stand) => {
    const clock = t + after;
    const show = Math.floor(clock / SHOW.every);
    const u = (clock % SHOW.every) / SHOW.lasts;
    if (u >= 1) {
      return;
    }
    const cx = x + (grain(show, stand) - 0.5) * 46;
    const cy = y + (grain(stand, show) - 0.5) * 18;
    const paint = SHELLS[(show + stand) % SHELLS.length];
    const reach = SHOW.reach * (0.7 + 0.5 * grain(show, stand + 4)) * (1 - (1 - u) ** 3);
    const left = (1 - u) ** 1.4 * SHOW.light;
    for (let ring = 1; ring <= SHOW.rings; ring++) {
      const far = (reach * ring) / SHOW.rings;
      const near = (reach * (ring - 0.45)) / SHOW.rings;
      for (let i = 0; i < SHOW.rays; i++) {
        const angle = ((i + ring * 0.5) / SHOW.rays) * TAU;
        const sag = SHOW.sag * u * u * (ring / SHOW.rings);
        hairline(
          cx + Math.cos(angle) * near,
          cy + Math.sin(angle) * near + sag * 0.7,
          cx + Math.cos(angle) * far,
          cy + Math.sin(angle) * far + sag,
          paint[ring - 1],
          (k) => left * k,
        );
      }
    }
    glow(cx, cy, reach * 1.5, paint[1], 0.28 * left);
  });
}

const SKY_LAMPS = { count: 9, seconds: 70, rise: 130, drift: 26 } as const;

export function drawSkyLamps(t: number): void {
  for (let i = 0; i < SKY_LAMPS.count; i++) {
    const u = (t / SKY_LAMPS.seconds + grain(i, 6)) % 1;
    const x = grain(i, 2) * W * 1.1 + u * SKY_LAMPS.drift + Math.sin(t * 0.5 + i) * 2;
    const y = 128 - u * SKY_LAMPS.rise;
    const size = 1 + grain(i, 8) * 1.2;
    disc(x, y, size, SKY_LAMP.paper, 1);
    fleck(x, y + size * 0.5, SKY_LAMP.hot);
    glow(x, y, size * 4, SKY_LAMP.paper, 0.3 + 0.08 * Math.sin(t * 4 + i));
  }
}

const PETALS = { count: 22, fall: 9, blow: 13, sway: 7 } as const;
const PETAL_TONES = [hex("#ffb0c0"), hex("#ffd890"), hex("#f0f0ff"), hex("#ff8a70")] as const;

export function drawPetals(t: number): void {
  for (let i = 0; i < PETALS.count; i++) {
    const fall = PETALS.fall * (0.7 + grain(i, 1) * 0.8);
    const y = (grain(i, 2) * H + t * fall) % H;
    const x = (grain(i, 3) * W + t * PETALS.blow * (0.6 + grain(i, 4)) + Math.sin(t * 1.1 + i) * PETALS.sway) % W;
    const turn = Math.sin(t * 3 + i * 1.7);
    hairline(x, y, x + turn * 1.6, y + Math.cos(t * 3 + i) * 0.8, PETAL_TONES[i % PETAL_TONES.length], 0.7);
  }
}

const EMBERS = { count: 14, rise: 16, from: 150 } as const;

export function drawEmbers(t: number): void {
  for (let i = 0; i < EMBERS.count; i++) {
    const u = (t * 0.12 * (0.7 + grain(i, 9)) + grain(i, 5)) % 1;
    const x = (grain(i, 7) * W + Math.sin(t * 0.9 + i * 3) * 8 + W) % W;
    fleck(x, EMBERS.from - u * EMBERS.rise * 6, LAMP_GLOW, Math.sin(u * Math.PI) * 0.75);
  }
}
