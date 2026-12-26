import { ascended, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { type SendLine, sendOne, sendRange } from "../shared/command";
import { earthCut } from "./heavenAndEarth";
import { riding } from "./ride";

const HIGH = 16;
const LOW = -12;
const PIN = 0.8;
const LONG = 2;
const AIR_RANGE = 180;
const AIR_REACH = 1.2;
const STEEP: readonly (readonly [number, number])[] = [
  [0.9, 0.42],
  [0.57, 0.82],
  [0.2, 0.98],
];

export function twinsPerPress(): number {
  if (ascended("yu_great")) {
    return 1;
  }
  return ascended("yu_myriad") ? 3 : 2;
}

function groundLines(): SendLine[] {
  const far = sendRange() * (tech("yu_im_twin") > 1 ? LONG : 1);
  const pinning = tech("yu_im_twin") > 0 ? { pin: PIN } : {};
  if (ascended("yu_great")) {
    return [{ range: far, cut: pinning }];
  }
  const high: SendLine = { up: HIGH, range: far };
  const low: SendLine = { up: LOW, cut: pinning };
  return [high, low, {}].slice(0, twinsPerPress());
}

function airLines(): SendLine[] {
  if (riding() && ascended("yu_cloudsea")) {
    return [0, 20, -20].slice(0, twinsPerPress()).map((ahead) => ({ dx: 0, dy: 1, range: AIR_RANGE, ahead }));
  }
  return STEEP.slice(0, twinsPerPress()).map(([dx, dy]) => ({
    dx: dx * hero.face,
    dy,
    range: sendRange() * AIR_REACH,
  }));
}

export function sendTwins(held: number): void {
  const lines = hero.ground ? groundLines() : airLines();
  for (const line of lines.slice(0, held)) {
    sendOne({ ...line, cut: { ...line.cut, ...earthCut() } });
  }
}
