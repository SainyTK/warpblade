import { strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import type { Enemy } from "../../../types/enemy";
import { PLAIN_TAG } from "../shared/blows";
import type { Mirage } from "../shared/mirage";
import { later } from "./later";
import { drawCut } from "./look";

const ANSWER = { power: 1.6, breaks: 0.5, push: 90, around: true, tag: PLAIN_TAG } as const;
const SOON = 0.03;
const CHEST = 18;

export const facesDraw = (): boolean => tech("za_mir_faces") > 0;

export function cutBack(m: Mirage, foe: Enemy | null): void {
  if (!foe || tech("za_mir_faces") < 2) {
    return;
  }
  const { x, y } = m;
  later(SOON, () => {
    drawCut([x, y - CHEST], enemyCenter(foe));
    strikeFoe(foe, ANSWER, { kind: "core", move: "faces", fromX: x });
  });
}
