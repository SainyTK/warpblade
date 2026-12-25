import { findBot } from "./bots/index.ts";
import { loadGame } from "./load.ts";
import { play } from "./play.ts";
const [hero, form, botName, seedText] = process.argv.slice(2);
const { game, server } = await loadGame("?stage=prologue");
const own = await findBot(botName);
const hits: string[] = [];
let lastStruck = 0;
let lastHp = 0;
const bot = { ...own, think(g: typeof game, pad: never, seen: never) {
  const h = g.state.hero;
  if (h.struckAt !== lastStruck) {
    lastStruck = h.struckAt;
    const near = g.state.game.enemies.filter((e: { x: number; duel: { tell: string | null } }) => Math.abs(e.x - h.x) < 70 && e.duel.tell).map((e: { type: string; rank: string; duel: { tell: string } }) => `${e.type}/${e.rank}/${e.duel.tell}`);
    hits.push(`${Math.round(g.adventure.stageSeconds())}s -${Math.round(lastHp - h.hp)} hp${Math.round(h.hp)} [${near.join(",")}]`);
  }
  lastHp = h.hp;
  own.think(g, pad, seen);
} };
const r = play(game, { hero, form, stage: "prologue", seconds: 480, seed: Number(seedText), bot });
console.log(r.outcome, r.falls, hits.join("\n"));
await server.close();
