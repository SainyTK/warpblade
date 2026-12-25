import { DAMAGE_NUMBERS as N, NUMBER_PUNCH, NUMBER_WORDS, WORD_LIFT } from "../constants/damageNumbers";
import { NUMBER_LOOK } from "../constants/effectLook";
import { GLYPH } from "../constants/font";
import { RES } from "../constants/stage";
import { textWidth } from "../engine/font";
import type { Enemy } from "../types/enemy";
import type { DamageNumber, DamageTag } from "../types/game";
import { numberFigure } from "../utils/numberFigure";
import { enemyBox } from "./enemies/enemy";
import { fxRng, game } from "./state";

/** a number over the same foe that popped within the merge window: quiet ones all join, loud ones only their own kind and size */
const mergeable = (n: DamageNumber, e: Enemy, tag: DamageTag, big: boolean, quiet: boolean): boolean =>
  n.foe === e && n.quiet === quiet && (quiet || (n.tag === tag && n.big === big)) && n.age < N.merge;

const wordShowing = (n: DamageNumber, e: Enemy, tag: DamageTag): boolean =>
  n.foe === e && n.tag === tag && !n.quiet && !n.bare && n.age < NUMBER_LOOK.wordShow + NUMBER_LOOK.wordFade;

const remove = (n: DamageNumber): void => {
  game.numbers.splice(game.numbers.indexOf(n), 1);
};

/** a new quiet number past the quiet cap pushes out the oldest quiet one, and a number over a foe that already has
 *  `perFoe` the oldest over it; past the cap, the oldest quiet number gives way, else the oldest plain one, else the
 *  oldest; words always stay */
function makeRoom(e: Enemy, quiet: boolean): void {
  const shown = game.numbers.filter((n) => n.value);
  const quietOnes = shown.filter((n) => n.quiet);
  if (quiet && quietOnes.length >= N.quietCap) remove(quietOnes[0]);
  const overFoe = game.numbers.filter((n) => n.value && n.foe === e);
  if (overFoe.length >= N.perFoe) remove(overFoe[0]);
  const left = game.numbers.filter((n) => n.value);
  if (left.length < N.cap) return;
  remove(left.find((n) => n.quiet) ?? left.find((n) => !n.big) ?? left[0]);
}

/**
 * A hit's number over the foe. Hits of one kind on the same foe within a moment add into one number, so a stream of
 * small hits reads as one growing figure, and crits stay apart from plain hits. Quiet numbers are for a skill's own hits: smaller, slower and dimmer than the hero's own.
 */
export function popNumber(e: Enemy, value: number, tag: DamageTag, big: boolean, quiet: boolean, heavy = false): void {
  const punch = quiet ? NUMBER_PUNCH.quiet : big ? NUMBER_PUNCH.big : heavy ? NUMBER_PUNCH.heavy : NUMBER_PUNCH.plain;
  const into = game.numbers.find((n) => mergeable(n, e, tag, big, quiet));
  if (into) {
    into.value += value;
    into.life = big ? N.bigLife : N.life;
    into.kick = N.kick;
    into.punch = Math.max(into.punch, punch);
    return;
  }
  makeRoom(e, quiet);
  const bare = Boolean(NUMBER_WORDS[tag]) && !quiet && game.numbers.some((n) => wordShowing(n, e, tag));
  const box = enemyBox(e);
  const x = (box[0] + box[2]) / 2 + fxRng.range(-4, 4);
  const vy = big ? N.bigRise : quiet ? N.quietRise : N.rise;
  const shape = { x, vy, value, tag, big, quiet, bare, punch };
  game.numbers.push({
    ...shape,
    y: freeY(shape, box[1] - N.above),
    age: 0,
    foe: e,
    life: big ? N.bigLife : N.life,
    kick: N.kick,
  });
}

type NumberShape = Pick<DamageNumber, "x" | "value" | "tag" | "big" | "quiet" | "bare" | "punch">;

type Rect = readonly [left: number, top: number, right: number, bottom: number];

const overlap = ([l, t, r, b]: Rect, [ol, ot, or, ob]: Rect): boolean => l < or && r > ol && t < ob && b > ot;

/** the art pixels a number covers with its word */
function numberRect(n: NumberShape, y: number): Rect {
  const scale = ((n.big ? NUMBER_LOOK.bigCell : NUMBER_LOOK.cell) + n.punch) / RES;
  const word = n.value && !n.quiet && !n.bare ? NUMBER_WORDS[n.tag] : "";
  const w = Math.max(textWidth(n.value ? numberFigure(n.value) : NUMBER_WORDS[n.tag], scale), textWidth(word));
  const top = word ? y - WORD_LIFT : y;
  return [n.x - w / 2 - 1, top - 1, n.x + w / 2 + 1, y + GLYPH.h * scale + 1];
}

/** the lowest height from `y` up where a new number overlaps none still showing, so a crowd of hits stacks */
export function freeY(n: NumberShape, y: number): number {
  const fresh = game.numbers.filter((o) => o.life > NUMBER_LOOK.fade).map((o) => numberRect(o, o.y));
  for (let i = 0; i < N.stackTries; i++, y -= N.stackStep) {
    const at = numberRect(n, y);
    if (!fresh.some((o) => overlap(at, o))) return y;
  }
  return y;
}

/** whether rising to `y` would run a number into one above it that it is clear of now */
function meetsAbove(n: DamageNumber, y: number): boolean {
  const now = numberRect(n, n.y);
  const next = numberRect(n, y);
  return game.numbers.some((o) => {
    const above = numberRect(o, o.y);
    return o !== n && o.y < n.y && overlap(next, above) && !overlap(now, above);
  });
}

/** damage numbers drift up until they meet one above them, slow down and expire */
export function updateNumbers(dt: number): void {
  for (const n of game.numbers) {
    n.life -= dt;
    n.age += dt;
    n.kick = Math.max(0, n.kick - dt);
    const y = n.y + n.vy * dt;
    if (!meetsAbove(n, y)) n.y = y;
    n.vy = Math.min(0, n.vy + N.slowdown * dt);
  }
  game.numbers = game.numbers.filter((n) => n.life > 0);
}
