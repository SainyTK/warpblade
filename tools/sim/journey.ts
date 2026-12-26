import { parseArgs } from "node:util";
import { findBot } from "./bots/index.ts";
import { loadGame } from "./load.ts";
import { look, makePad, takePicks } from "./play.ts";
import { seedCrypto } from "./shims.ts";

const THINK_EVERY = 13;
const STEPS_PER_SECOND = 120;

const { values } = parseArgs({
  options: {
    hero: { type: "string", default: "kael" },
    form: { type: "string", default: "riftdancer" },
    bot: { type: "string", default: "thinker" },
    mode: { type: "string", default: "expedition" },
    seed: { type: "string", default: "1" },
    legs: { type: "string", default: "8" },
    seconds: { type: "string", default: "1500" },
    pacts: { type: "string", default: "" },
  },
});

const bot = await findBot(values.bot);
const { game, server } = await loadGame("?stage=prologue", true);
const { state, journey, step } = game;
const seed = Number(values.seed);
state.setCharacter(game.roster.CHARACTERS.find((c: { id: string }) => c.id === values.hero));
game.menu.closeMenu?.();
game.input.releaseAll();
seedCrypto(seed);
state.rng.s = Math.imul(seed, 2654435761) >>> 0 || 1;
bot.start?.(seed);
if (values.mode === "lords") {
  journey.startLords();
} else {
  journey.startExpedition();
}
for (const pact of values.pacts.split(",").filter(Boolean)) {
  game.bonds.takePact(pact);
}
const { pad, age } = makePad(game);
const legs: string[] = [];
let ended = false;
game.runEnd.onRunEnd(() => {
  ended = true;
});
let steps = 0;
let falls = 0;
let last = "";
const most = Number(values.seconds) * STEPS_PER_SECOND;

function rest(): boolean {
  const now = journey.currentJourney();
  if (!now || now.phase === "fight") {
    return false;
  }
  if (now.phase === "pacts") {
    journey.choosePact(now.pactChoices[0]);
    legs.push(`pact ${now.pactChoices[0]}`);
  } else if (now.phase === "home") {
    journey.goDeeper();
  } else {
    const door = journey.chooseDoor(0);
    legs.push(`leg ${now.leg}: ${door.stage} ${door.kind} for ${door.pay}, level ${state.progress.level}, crystal ${now.crystal.toFixed(2)}, falls ${falls}, ${Math.round(state.game.clock)} s`);
  }
  return true;
}

while (steps < most && !ended && (journey.currentJourney()?.leg ?? 99) <= Number(values.legs)) {
  if (rest()) {
    continue;
  }
  if (state.progress.picks.length || state.game.mode === "pick") {
    takePicks(game, { form: values.form });
  }
  if (steps % THINK_EVERY === 0 && state.hero.state !== "dead") {
    bot.think(game, pad, look(game));
  }
  step.stepGame();
  age();
  steps++;
  if (state.hero.state === "dead" && last !== "dead") {
    falls++;
  }
  last = state.hero.state;
}
const final = game.runEnd.lastRun();
console.log(legs.join("\n"));
console.log(
  JSON.stringify({
    mode: values.mode,
    ended,
    legs: final?.journey?.legs ?? journey.currentJourney()?.cleared,
    goal: final?.journey?.goal,
    falls,
    level: final?.report.level ?? state.progress.level,
    coins: final?.coins ?? state.game.coins,
    clock: Math.round(steps / STEPS_PER_SECOND),
  }),
);
await server.close();
