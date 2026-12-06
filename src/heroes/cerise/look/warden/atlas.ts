import { ATLAS_PARTS } from "../../../../constants/heroAtlas";
import type { Color } from "../../../../types/color";
import type { AtlasPart, AtlasPixels } from "../../../../types/heroAtlas";
import { alongLight, eachOpaque, type Hsl, type LightStop, pixelIndex, setPixel } from "../../../../utils/atlasPaint";
import { cb, cg, cr } from "../../../../utils/color";
import { BRIAR, THORN_OUTLINE, WARDEN_COLORS as WC } from "./colors";

/** the white coat's lightness, from its deepest fold to its brightest cloth, as crimson */
const CRIMSON: readonly LightStop[] = [
  [0.3, WC.coatDeep],
  [0.55, WC.coatDark],
  [0.8, WC.coat],
  [0.98, WC.coatLight],
];
/** the rose bands as gold trim */
const GOLD: readonly LightStop[] = [
  [0.2, WC.trimDark],
  [0.4, WC.trim],
  [0.62, WC.trimLight],
];
/** the cape's rose lining as black plum */
const PLUM: readonly LightStop[] = [
  [0.2, WC.scarfDark],
  [0.35, WC.scarf],
  [0.55, WC.scarfLight],
];

/** below this lightness a pixel is an outline or a fold in shadow and stays as drawn */
const INK = 0.27;

/** above this lightness a pixel is white cloth whatever its faint tint */
const BLEACHED = 0.9;

const isCloth = ({ sat, light }: Hsl): boolean =>
  light > BLEACHED || (light >= INK && (sat < 0.2 || (sat < 0.4 && light > 0.7)));
const isRose = ({ hue, sat, light }: Hsl): boolean => sat >= 0.4 && light < 0.7 && (hue >= 340 || hue <= 15);

/** the parts in the white coat, and in each the rows below which the glove starts and the cloth ends */
const COAT_PARTS: readonly [AtlasPart, number][] = [
  ["torso", Infinity],
  ["rearTorso", Infinity],
  ["upperArm", Infinity],
  ["forearm", 21],
  ["coat", Infinity],
];

function paint(atlas: AtlasPixels, i: number, c: Color): void {
  atlas.data[i] = cr(c);
  atlas.data[i + 1] = cg(c);
  atlas.data[i + 2] = cb(c);
}

/** a rose pixel on the cape with white cloth further along its row is the embroidered rose, not the lining */
function embroidered(atlas: AtlasPixels, part: AtlasPart, x: number, y: number): boolean {
  if (part !== "coat") {
    return false;
  }
  const [x0, y0, w] = ATLAS_PARTS.coat;
  for (let ahead = x + 1; ahead < w; ahead++) {
    const i = pixelIndex(atlas, x0 + ahead, y0 + y);
    if (atlas.data[i + 3] > 0 && Math.min(atlas.data[i], atlas.data[i + 1], atlas.data[i + 2]) > 200) {
      return true;
    }
  }
  return false;
}

function recolour(atlas: AtlasPixels, part: AtlasPart, glove: number): void {
  eachOpaque(atlas, ATLAS_PARTS[part], (x, y, hsl, i) => {
    if (y >= glove) {
      return;
    }
    if (isCloth(hsl)) {
      paint(atlas, i, alongLight(CRIMSON, hsl.light));
    } else if (isRose(hsl)) {
      const lining = part === "coat" && !embroidered(atlas, part, x, y);
      paint(atlas, i, alongLight(lining ? PLUM : GOLD, hsl.light));
    }
  });
}

/** the briar's path down the forearm, in atlas pixels from the part's corner: from the guard at the hand to the elbow */
const VINE = [
  [12, 27],
  [5, 22],
  [12, 16],
  [5, 10],
  [11, 4],
] as const;
/** the thorn tips on three of its turns */
const THORN_TIPS = [
  [4, 21],
  [13, 15],
  [4, 9],
] as const;
/** how wide the stem is, in atlas pixels: about one art pixel on the drawn forearm */
const STEM = 3;

function opaque(atlas: AtlasPixels, x: number, y: number): boolean {
  return atlas.data[pixelIndex(atlas, x, y) + 3] > 0;
}

function vineSteps(): [number, number][] {
  const steps: [number, number][] = [];
  for (let k = 1; k < VINE.length; k++) {
    const [ax, ay] = VINE[k - 1];
    const [bx, by] = VINE[k];
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let s = 0; s <= n; s++) {
      steps.push([Math.round(ax + ((bx - ax) * s) / n), Math.round(ay + ((by - ay) * s) / n)]);
    }
  }
  return steps;
}

/** the briar wound round the forearm: a dark rim, the green stem lit on its upper side, and three rose thorn tips */
function windBriar(atlas: AtlasPixels): void {
  const [x0, y0] = ATLAS_PARTS.forearm;
  const steps = vineSteps();
  const half = Math.floor(STEM / 2);
  const cover = (pad: number, c: (dy: number) => Color) => {
    for (const [x, y] of steps) {
      for (let dy = -half - pad; dy <= half + pad; dy++) {
        for (let dx = -pad; dx <= pad; dx++) {
          const ax = x0 + x + dx;
          const ay = y0 + y + dy;
          if (opaque(atlas, ax, ay)) {
            setPixel(atlas, ax, ay, c(dy));
          }
        }
      }
    }
  };
  cover(1, () => THORN_OUTLINE);
  cover(0, (dy) => (dy < 0 ? BRIAR.light : BRIAR.stem));
  for (const [x, y] of THORN_TIPS) {
    for (const [dx, dy] of [
      [0, 0],
      [0, -1],
    ] as const) {
      if (opaque(atlas, x0 + x + dx, y0 + y + dy)) {
        setPixel(atlas, x0 + x + dx, y0 + y + dy, BRIAR.tip);
      }
    }
  }
}

/**
 * The Rose Warden's generated art, from Cerise's own: the white coat, sleeves and cape turned crimson, the rose bands
 * gold, the cape's lining black plum, and a briar wound round the sword forearm. Her head, hair, gloves, breeches,
 * boots and rapier stay as drawn.
 */
export function repaintWardenAtlas(atlas: AtlasPixels): void {
  for (const [part, glove] of COAT_PARTS) {
    recolour(atlas, part, glove);
  }
  windBriar(atlas);
}
