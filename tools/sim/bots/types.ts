import type { Game } from "../load.ts";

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
  walk(dir: number): void;
}

export interface Bot {
  name: string;
  start?(seed: number): void;
  think(game: Game, pad: Pad, seen: readonly Seen[]): void;
}
