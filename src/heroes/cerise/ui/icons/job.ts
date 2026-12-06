import type { SpriteCanvas } from "../../../../engine/sprite";
import { fill } from "../../../../ui/skills/icons/parts";
import { WHITE } from "../../../../utils/color";
import { BRIAR, WARDEN_RAMP as W } from "../../look/warden/colors";
import { rapier } from "./parts";

/** the rose's petals round its heart, from the outer ring in */
const PETALS = [
  [-2.2, 0.6, 1.5, W[2]],
  [2.2, 0.6, 1.5, W[2]],
  [0, 2.1, 1.5, W[1]],
  [-1.2, -1.5, 1.5, W[3]],
  [1.4, -1.4, 1.5, W[3]],
  [0, 0, 1.4, W[4]],
] as const;

/** where the rose sits and where its stem runs from */
const ROSE = [5, 5] as const;
const STEM_FOOT = [13, 14] as const;
const THORNS = [
  [7.6, 8.4, 8.4, 7.2],
  [10, 10.8, 11, 10.2],
  [9.2, 11.6, 8.4, 12.6],
] as const;

/** the Rose Warden's icon: a crimson rose on a thorned stem crossing her rapier's point */
export const CERISE_JOB_ICONS: Record<string, (s: SpriteCanvas) => void> = {
  cerise_warden: (s) => {
    rapier(s, 3, 13, 14, 2);
    fill(s, () => {
      s.stroke(ROSE[0], ROSE[1], STEM_FOOT[0], STEM_FOOT[1], 0.6, BRIAR.stem);
      for (const [x0, y0, x1, y1] of THORNS) {
        s.stroke(x0, y0, x1, y1, 0.5, BRIAR.light);
        s.set(x1, y1, BRIAR.tip);
      }
    });
    fill(s, () => {
      for (const [dx, dy, r, c] of PETALS) {
        s.dot(ROSE[0] + dx, ROSE[1] + dy, r, c);
      }
      s.set(ROSE[0] - 0.5, ROSE[1] - 0.5, W[5]);
      s.set(ROSE[0] - 1.4, ROSE[1] - 1.9, WHITE);
    });
  },
};
