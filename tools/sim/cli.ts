import { parseArgs } from "node:util";
import type { Bot } from "./bots/types.ts";
import { loadGame } from "./load.ts";
import { play } from "./play.ts";

/** a bot lives in bots/<name>.ts and exports itself under its own name */
async function findBot(name: string): Promise<Bot> {
  const file: Record<string, Bot> = await import(`./bots/${name}.ts`);
  const bot = file[name];
  if (!bot) {
    throw new Error(`bots/${name}.ts does not export ${name}`);
  }
  return bot;
}

const { values } = parseArgs({
  options: {
    hero: { type: "string", default: "kael" },
    form: { type: "string", default: "base" },
    stage: { type: "string", default: "prologue" },
    bot: { type: "string", default: "thinker" },
    seconds: { type: "string", default: "480" },
    brief: { type: "boolean", default: false },
  },
});

const { game, server } = await loadGame(`?stage=${values.stage}`);
const started = performance.now();
const report = play(game, {
  hero: values.hero,
  form: values.form,
  stage: values.stage,
  seconds: Number(values.seconds),
  bot: await findBot(values.bot),
});
const wall = Math.round(performance.now() - started) / 1000;
if (values.brief) {
  const { every, moves, ...line } = report;
  console.log(JSON.stringify({ ...line, wall }));
} else {
  console.log(JSON.stringify({ ...report, wall }, null, 1));
}
await server.close();
