import { place } from "../../../engine/frame";
import { addDevice } from "../../../game/devices";
import { game } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { StageHazard } from "../../../types/campaign";
import { inView } from "../../../utils/views";
import { drawBrood, resetBrood, updateBrood } from "../brood";
import { forgetTar } from "../honey";
import { drawComb } from "./drawComb";
import { COMB, COMB_SITES } from "./sites";
import { spillGold } from "./spill";

const REFILL = 14;
const MARGIN = 40;

let struckAt: number[] = [];

const since = (i: number): number => game.t - struckAt[i];
const full = (i: number): boolean => since(i) >= REFILL;

function strikeComb(i: number): void {
  const { x, y } = COMB_SITES[i];
  struckAt[i] = game.t;
  spillGold(x, y - COMB.tall / 2);
}

export const hiveDevice: StageHazard = {
  reset() {
    struckAt = COMB_SITES.map(() => Number.NEGATIVE_INFINITY);
    forgetTar();
    resetBrood();
    COMB_SITES.forEach(({ x, y }, i) => {
      addDevice({
        box: () => [x - COMB.half, y - COMB.tall - 6, x + COMB.half, y],
        ready: () => full(i),
        struck: () => strikeComb(i),
      });
    });
  },
  update(dt) {
    updateBrood(dt);
    COMB_SITES.forEach((_, i) => {
      if (full(i) && since(i) - dt < REFILL) {
        sfx.chime();
      }
    });
  },
  drawBack(cameraX, t) {
    place();
    COMB_SITES.forEach((site, i) => {
      if (inView(cameraX, site.x, MARGIN)) {
        drawComb(site, Math.min(1, since(i) / REFILL), since(i) - REFILL, t);
      }
    });
    drawBrood(t);
  },
};
