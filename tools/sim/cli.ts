import { parseArgs } from "node:util";
import { findBot } from "./bots/index.ts";
import { loadGame } from "./load.ts";
import { play } from "./play.ts";

const { values } = parseArgs({
  options: {
    hero: { type: "string", default: "kael" },
    form: { type: "string", default: "base" },
    stage: { type: "string", default: "prologue" },
    bot: { type: "string", default: "thinker" },
    seconds: { type: "string", default: "480" },
    seed: { type: "string", default: "1" },
    techniques: { type: "string", default: "" },
    ascension: { type: "string", default: "0" },
    vows: { type: "string", default: "" },
    brief: { type: "boolean", default: false },
  },
});

const bot = await findBot(values.bot);
const { game, server } = await loadGame(`?stage=${values.stage}`);
const started = performance.now();
const report = play(game, {
  hero: values.hero,
  form: values.form,
  stage: values.stage,
  seconds: Number(values.seconds),
  seed: Number(values.seed),
  bot,
  techniques: values.techniques.split(",").filter(Boolean),
  ascension: Number(values.ascension),
  vows: values.vows.split(",").filter(Boolean),
});
const wall = Math.round(performance.now() - started) / 1000;
if (values.brief) {
  const { every, moves, ...line } = report;
  console.log(JSON.stringify({ ...line, wall }));
} else {
  console.log(JSON.stringify({ ...report, wall }, null, 1));
}
await server.close();
