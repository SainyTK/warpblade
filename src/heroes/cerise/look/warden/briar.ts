import type { SpriteCanvas } from "../../../../engine/sprite";
import type { Vec } from "../../../../types/rig";
import type { Material } from "../../types/look";
import { along, drawCeriseArm } from "../parts/arm";
import { BRIAR } from "./colors";

const GOLD_CUFF: Material = ["trim", "trimLight", "trimDark"];

/** the vine's turns round the forearm, from the guard back to the elbow: how far along and how far across each sits */
const TURNS = [
  [0, 0],
  [0.22, 0.9],
  [0.44, -0.9],
  [0.66, 0.9],
  [0.86, -0.7],
] as const;

/** the three turns that carry a thorn */
const THORNED = [1, 2, 3] as const;

function turnAt(hand: Vec, elbow: Vec, [u, w]: readonly [number, number]): Vec {
  const [x, y] = along(hand, elbow, u);
  const dx = elbow[0] - hand[0];
  const dy = elbow[1] - hand[1];
  const d = Math.hypot(dx, dy) || 1;
  return [x - (dy / d) * w, y + (dx / d) * w];
}

/**
 * The Rose Warden's sword arm: Cerise's arm with gold cuffs, and on the arm in front a briar vine one pixel wide wound
 * from the guard down the forearm, lit on its upper turns, with three rose thorn tips
 */
export function drawWardenArm(s: SpriteCanvas, shoulder: Vec, elbow: Vec, hand: Vec, front: boolean): void {
  drawCeriseArm(s, shoulder, elbow, hand, front, GOLD_CUFF);
  if (!front) {
    return;
  }
  const turns = TURNS.map((t) => turnAt(hand, elbow, t));
  s.begin();
  for (let i = 1; i < turns.length; i++) {
    s.stroke(turns[i - 1][0], turns[i - 1][1], turns[i][0], turns[i][1], 0.5, BRIAR.stem);
  }
  s.shadeEdges(BRIAR.stem, BRIAR.light, BRIAR.stem);
  s.commit();
  s.begin();
  for (const i of THORNED) {
    s.set(turns[i][0], turns[i][1] - 0.5, BRIAR.tip);
  }
  s.commit(false);
}
