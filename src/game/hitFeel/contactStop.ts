import { ENEMIES } from "../../constants/enemies";
import { CONTACT_STOP } from "../../constants/hitFeel";
import type { Enemy } from "../../types/enemy";
import { lerp } from "../../utils/math";
import { game } from "../state";
import { hitStop } from "../world";

let spent = 0;
let spentAt = 0;

export function contactStop(seconds: number, struck: readonly Enemy[]): void {
  const waited = Math.abs(game.clock - spentAt);
  spent *= 0.5 ** (waited / CONTACT_STOP.halfLife);
  spentAt = game.clock;
  const heaviest = struck.reduce((most, e) => Math.max(most, ENEMIES[e.type].weight), 0);
  const wanted = seconds * lerp(CONTACT_STOP.lightest, CONTACT_STOP.heaviest, heaviest);
  const given = Math.min(wanted, Math.max(CONTACT_STOP.least, CONTACT_STOP.budget - spent));
  spent += Math.max(0, given - Math.max(0, game.freeze));
  hitStop(given);
}
