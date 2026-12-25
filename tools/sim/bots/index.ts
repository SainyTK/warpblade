import { casual } from "./casual.ts";
import { flee } from "./flee.ts";
import { idle } from "./idle.ts";
import { mash } from "./mash.ts";
import { thinker } from "./thinker.ts";
import type { Bot } from "./types.ts";

export const BOTS: Readonly<Record<string, Bot>> = { idle, flee, mash, casual, thinker };
