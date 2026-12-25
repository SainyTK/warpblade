import { ENEMIES } from "../../constants/enemies";
import { CONTACT_STOP } from "../../constants/hitFeel";
import type { Enemy } from "../../types/enemy";
import { lerp } from "../../utils/math";
import { hitStop } from "../world";

export function contactStop(seconds: number, struck: readonly Enemy[]): void {
  const heaviest = struck.reduce((most, e) => Math.max(most, ENEMIES[e.type].weight), 0);
  hitStop(seconds * lerp(CONTACT_STOP.lightest, CONTACT_STOP.heaviest, heaviest));
}
