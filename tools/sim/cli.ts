import { parseArgs } from "node:util";
import { BOTS } from "./bots/index.ts";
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
    brief: { type: "boolean", default: false },
  },
});

const bot = BOTS[values.bot];
if (!bot) {
  throw new Error(`no bot ${values.bot}: ${Object.keys(BOTS).join(", ")}`);
}
const { game, server } = await loadGame(`?stage=${values.stage}`);
const started = performance.now();
const report = play(game, {
  hero: values.hero,
  form: values.form,
  stage: values.stage,
  seconds: Number(values.seconds),
  seed: Number(values.seed),
  bot,
});
const wall = Math.round(performance.now() - started) / 1000;
if (values.brief) {
  const { every, moves, ...line } = report;
  console.log(JSON.stringify({ ...line, wall }));
} else {
  console.log(JSON.stringify({ ...report, wall }, null, 1));
}
await server.close();
