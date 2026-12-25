import {
  ALIVE_CAP_BY_SHARE,
  DEFENSE_SECONDS,
  FOES_PER_HUNDREDTH,
  FRONTS,
  type Front,
  LEVEL_BY_SHARE,
  PACK_SIZE_BY_SHARE,
  REVIVE,
  THIN_FIELD_BY_SHARE,
} from "../constants/defense";
import { MAX_LEVEL } from "../constants/growth";
import { clamp } from "./math";

type Anchors = readonly (readonly [number, number])[];

const LOOKS = 10;

export function alongAnchors(anchors: Anchors, at: number): number {
  const next = anchors.findIndex(([x]) => x >= at);
  if (next === 0) return anchors[0][1];
  if (next < 0) return anchors[anchors.length - 1][1];
  const [x0, y0] = anchors[next - 1];
  const [x1, y1] = anchors[next];
  return y0 + ((y1 - y0) * (at - x0)) / (x1 - x0);
}

/** how far into the stage a moment is, from 0 to 1 */
export const shareAt = (seconds: number): number => clamp(seconds / DEFENSE_SECONDS);

/** the moment a share of the stage is reached */
export const secondsAt = (share: number): number => share * DEFENSE_SECONDS;

export const levelAtShare = (share: number): number => clamp(alongAnchors(LEVEL_BY_SHARE, clamp(share)), 1, MAX_LEVEL);

export const levelAtSecond = (seconds: number): number => levelAtShare(shareAt(seconds));

export const lookShareAt = (seconds: number): number => clamp(Math.floor(shareAt(seconds) * LOOKS) / (LOOKS - 1));

export const foesPerSecond = (seconds: number): number =>
  (alongAnchors(FOES_PER_HUNDREDTH, shareAt(seconds)) * 100) / DEFENSE_SECONDS;

export const aliveCap = (seconds: number): number => Math.round(alongAnchors(ALIVE_CAP_BY_SHARE, shareAt(seconds)));

export const thinField = (seconds: number): number => alongAnchors(THIN_FIELD_BY_SHARE, shareAt(seconds));

export const packSize = (seconds: number): number => alongAnchors(PACK_SIZE_BY_SHARE, shareAt(seconds));

export function frontAt(seconds: number): Front {
  const share = shareAt(seconds);
  let found = FRONTS[0];
  for (const front of FRONTS) if (front.from <= share) found = front;
  return found;
}

export const reviveSeconds = (falls: number): number =>
  Math.min(REVIVE.mostSeconds, REVIVE.firstSeconds * REVIVE.growth ** Math.max(0, falls));

export const secondsLeft = (elapsed: number): number => Math.max(0, DEFENSE_SECONDS - elapsed);
