import type { CueWord } from "../types/game";
import { freeY } from "./numbers";
import { game } from "./state";

/** a word that pops at a point without a number: an evade, a perfect dodge */
export function cue(x: number, y: number, word: CueWord): void {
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
