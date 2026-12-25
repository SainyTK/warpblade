import { parseArgs } from "node:util";
import { mash } from "./bots/mash.ts";
import { thinker } from "./bots/thinker.ts";
import { vesper } from "./bots/vesper.ts";
import { loadGame } from "./load.ts";
import { play } from "./play.ts";

const BOTS = { mash, thinker, vesper };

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
  bot: BOTS[values.bot as keyof typeof BOTS],
});
const wall = Math.round(performance.now() - started) / 1000;
if (values.brief) {
  const { every, moves, ...line } = report;
  console.log(JSON.stringify({ ...line, wall }));
} else {
  console.log(JSON.stringify({ ...report, wall }, null, 1));
}
await server.close();
