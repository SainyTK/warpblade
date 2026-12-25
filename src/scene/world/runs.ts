import { PLATE_FW } from "../../constants/depth";
import { FH } from "../../constants/stage";

export interface Runs {
  rowStart: Uint32Array;
  runs: Uint16Array;
}

export function findRuns(shown: (i: number) => boolean): Runs {
  const rowStart = new Uint32Array(FH + 1);
  const runs: number[] = [];
  for (let iy = 0; iy < FH; iy++) {
    rowStart[iy] = runs.length;
    const row = iy * PLATE_FW;
    for (let ix = 0; ix < PLATE_FW; ix++) {
      if (!shown(row + ix)) continue;
      const first = ix;
      while (ix + 1 < PLATE_FW && shown(row + ix + 1)) ix++;
      runs.push(first, ix + 1);
    }
  }
  rowStart[FH] = runs.length;
  return { rowStart, runs: Uint16Array.from(runs) };
}
