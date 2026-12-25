import type { Game } from "../load.ts";

/** what a bot sees of one foe, read the way a player could */
export interface Seen {
  // biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
  foe: any;
  gap: number;
  ahead: boolean;
  lift: number;
}

export interface Pad {
  hold(action: string, on: boolean): void;
  tap(action: string): void;
  /** walk this way: -1, 0 or 1 */
  walk(dir: number): void;
}

export interface Bot {
  name: string;
  /** a new run begins: forget the last one and roll from this seed */
  start?(seed: number): void;
  /** called every `EVERY` steps, about eight times a second */
  think(game: Game, pad: Pad, seen: readonly Seen[]): void;
}
