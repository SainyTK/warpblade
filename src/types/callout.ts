import type { Color } from "./color";

/** a word on a plate over a big foe: how long it has shown and how long it has left, in seconds */
export interface CalloutWord {
  word: string;
  ink: Color;
  age: number;
  left: number;
}
