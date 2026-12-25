import { CALLOUT } from "../constants/callout";
import { DAMAGE_NUMBERS, NUMBER_WORDS, WORD_LIFT } from "../constants/damageNumbers";
import { FEEDBACK_EDGE, NUMBER_INK, NUMBER_INK_QUIET } from "../constants/effectColors";
import { NUMBER_LOOK as L } from "../constants/effectLook";
import { GLYPH } from "../constants/font";
import { RES } from "../constants/stage";
import { game } from "../game/state";
import { settings } from "../store/settings";
import type { Enemy } from "../types/enemy";
import type { DamageNumber } from "../types/game";
import { scale, WHITE } from "../utils/color";
import { clamp } from "../utils/math";
import { numberFigure } from "../utils/numberFigure";
import { calloutOver } from "./callouts";
import { drawFineText } from "./numberText";

/** how much darker the lower rows of a figure are */
const SHADE = 0.78;

/** a hero's own number pops white for a moment, then settles into its ink */
function drawFigure(n: DamageNumber, y: number, a: number): void {
  const popping = !n.quiet && n.kick > DAMAGE_NUMBERS.kick - L.pop;
  const ink = n.quiet ? (NUMBER_INK_QUIET[n.tag] ?? NUMBER_INK[n.tag]) : NUMBER_INK[n.tag];
  const grow = Math.round((n.punch * n.kick) / DAMAGE_NUMBERS.kick);
  const cell = (n.big ? L.bigCell : L.cell) + grow;
  drawFineText(
    numberFigure(n.value),
    n.x,
    y - (grow * GLYPH.h) / (2 * RES),
    popping ? WHITE : ink,
    popping ? ink : scale(ink, SHADE),
    FEEDBACK_EDGE,
    cell,
    a,
  );
}

/** damage numbers rise and fade over the foes; crits are drawn larger and special hits carry their word for a moment.
 * Numbers of a skill's own hits are duller and carry no word, so the hero's own hits read first.
 * With damage numbers off in the options, only the words without a number (EVADE, PERFECT, PARRY) still show. */
export function drawNumbers(): void {
  const floors = new Map<Enemy, number | null>();
  const floorOf = (foe: Enemy): number | null => {
    if (!floors.has(foe)) floors.set(foe, calloutOver(foe)?.bottom ?? null);
    return floors.get(foe) ?? null;
  };
  for (const n of game.numbers) {
    if (n.value && !settings.damageNumbers) continue;
    const ink = NUMBER_INK[n.tag];
    const word = NUMBER_WORDS[n.tag];
    const life = Math.min(1, n.life / L.fade);
    if (n.tag === "kills") {
      const cell = L.bigCell + Math.round((n.punch * n.kick) / DAMAGE_NUMBERS.kick);
      drawFineText(`${n.value} ${word}`, n.x, n.y, ink, scale(ink, SHADE), FEEDBACK_EDGE, cell, life);
      continue;
    }
    if (!n.value) {
      drawFineText(word, n.x, n.y, ink, scale(ink, SHADE), FEEDBACK_EDGE, L.cell, life);
      continue;
    }
    const worded = Boolean(word) && !n.quiet && !n.bare;
    const wordAlpha = worded ? (L.wordShow - n.age) / L.wordFade : 0;
    const lift = worded ? WORD_LIFT : 0;
    const floor = n.foe ? floorOf(n.foe) : null;
    const least = floor === null ? n.y : floor + CALLOUT.numberGap + lift;
    const y = Math.max(n.y, least);
    const a = life * clamp(1 - (y - n.y) / CALLOUT.numberFade);
    if (a <= 0) continue;
    drawFigure(n, y, a);
    if (wordAlpha > 0)
      drawFineText(word, n.x, y - WORD_LIFT, ink, scale(ink, SHADE), FEEDBACK_EDGE, L.cell, Math.min(a, wordAlpha));
  }
}
