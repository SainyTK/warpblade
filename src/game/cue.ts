import { CUE_REPEAT } from "../constants/damageNumbers";
import type { CueWord, DamageNumber } from "../types/game";
import { flareDefence } from "./hitFeel";
import { freeY } from "./numbers";
import { game } from "./state";

const repeats = (n: DamageNumber, x: number, y: number, word: CueWord): boolean =>
  n.tag === word && !n.value && !n.foe && Math.abs(n.x - x) < CUE_REPEAT.reach && Math.abs(n.y - y) < CUE_REPEAT.reach;

/** a word that pops at a point without a number: an evade, a perfect dodge; the same word still showing near the
 *  point gives way, so a word never shows twice side by side */
export function cue(x: number, y: number, word: CueWord): void {
  flareDefence(word);
  game.numbers = game.numbers.filter((n) => !repeats(n, x, y, word));
  game.numbers.push({
    x,
    y: freeY({ x, value: 0, tag: word, big: false, quiet: false, bare: false, punch: 0 }, y),
    vy: -40,
    value: 0,
    tag: word,
    big: false,
    quiet: false,
    bare: false,
    foe: null,
    life: 0.8,
    age: 0,
    kick: 0,
    punch: 0,
  });
}
