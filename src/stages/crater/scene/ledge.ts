import { type LedgePaint, ledgeLip } from "../../../scene/ledge";
import { mix, scale } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { COMET, STAR, STAR_ROCK } from "../colors";

const ROCK = { deep: 24, tip: 0.42, rough: 6, step: 5 } as const;
const FACET = { wide: 9, tall: 7, seam: 0.9, lit: 0.55 } as const;
const VEIN = 0.88;

interface Facet {
  tone: number;
  seam: number;
  rise: number;
}

function facetAt(x: number, y: number, seed: number): Facet {
  const column = Math.floor(x / FACET.wide);
  const row = Math.floor(y / FACET.tall);
  let near = { d: Number.POSITIVE_INFINITY, tone: 0, rise: 0 };
  let next = Number.POSITIVE_INFINITY;
  for (let j = row - 1; j <= row + 1; j++) {
    for (let i = column - 1; i <= column + 1; i++) {
      const cx = (i + grain(i + seed, j)) * FACET.wide;
      const cy = (j + grain(i, j + seed)) * FACET.tall;
      const d = Math.hypot(x - cx, y - cy);
      if (d < near.d) {
        next = near.d;
        near = { d, tone: grain(i + seed, j * 3 + 1), rise: cy - y + (cx - x) * 0.4 };
      } else {
        next = Math.min(next, d);
      }
    }
  }
  return { tone: near.tone, seam: next - near.d, rise: near.rise };
}

export const floatingRock: LedgePaint = (c, at, P) => {
  const wide = at.x1 - at.x0;
  const seed = at.seed % 97;
  const bottom = (x: number): number => {
    const u = (x - at.x0) / wide;
    const side = u < ROCK.tip ? u / ROCK.tip : (1 - u) / (1 - ROCK.tip);
    const jag = grain(Math.floor((x - at.x0) / ROCK.step), seed) * ROCK.rough;
    return at.y + 4 + Math.max(0, side) ** 0.8 * (ROCK.deep - ROCK.rough - 4) + jag;
  };
  const glint = at.seed % 4 ? STAR[2] : COMET[2];
  c.column(
    at.x0,
    at.x1,
    () => at.y,
    bottom,
    (x, y) => {
      if (y > bottom(x) - 0.8) {
        return P.mortar;
      }
      const v = y - at.y;
      const { tone, seam, rise } = facetAt(x - at.x0, v, seed);
      if (seam < FACET.seam) {
        return tone > VEIN ? glint : P.mortar;
      }
      const face = mix(STAR_ROCK[1], STAR_ROCK[2], 0.35 + 0.65 * tone);
      const lit = rise > 0 ? mix(face, STAR_ROCK[3], FACET.lit * Math.min(1, rise / 3)) : face;
      return scale(lit, 1.1 - (v / ROCK.deep) * 0.45);
    },
  );
  ledgeLip(c, at, P);
};
