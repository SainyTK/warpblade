import { casual } from "./casual.ts";
import { mash } from "./mash.ts";
import { thinker } from "./thinker.ts";
import type { Bot } from "./types.ts";

export const BOTS: Readonly<Record<string, Bot>> = { mash, casual, thinker };
