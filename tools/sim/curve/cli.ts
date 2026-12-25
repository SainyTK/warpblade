import { parseArgs } from "node:util";
import { findBot } from "../bots/index.ts";
import { loadGame } from "../load.ts";
import { play } from "../play.ts";

const { values } = parseArgs({
  options: {
    stage: { type: "string", default: "prologue" },
    form: { type: "string", default: "base" },
    bot: { type: "string", default: "thinker" },
    seed: { type: "string", default: "1" },
  },
});

const BAND = 3;
const { game, server } = await loadGame(`?stage=${values.stage}`);
const roles = await server.ssrLoadModule("/src/combat/duel/roleOf.ts");
const blows = new Map<string, number[]>();
const lives = new Map<string, number[]>();
const born = new WeakSet<object>();
const bandOf = (level: number): number => Math.floor((level - 1) / BAND) * BAND + 1;
const note = (map: Map<string, number[]>, key: string, value: number): void => {
  map.set(key, [...(map.get(key) ?? []), value]);
};
const watch = (): void => {
  const level = game.state.progress.level;
  for (const foe of game.state.game.enemies) {
    if (!born.has(foe)) {
      born.add(foe);
      note(lives, `${bandOf(level)}|${roles.roleOf(foe)}`, foe.max);
    }
  }
};
const kit = game.combat.kit;
const wrapLanded = (): void => {
  const k = kit();
  if (k.__watched) {
    return;
  }
  const own = k.landed;
  k.__watched = true;
  k.landed = (hit: { kind: string; killed: boolean; damage: number; crushed: boolean; foe: { duel: { steel: number; broken: number } } }) => {
    own?.(hit);
    if (hit.kind === "light" && !hit.killed && !hit.crushed && hit.foe.duel.steel <= 0 && hit.foe.duel.broken <= 0) {
      note(blows, String(bandOf(game.state.progress.level)), hit.damage);
    }
  };
};
const median = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const player = await findBot(values.bot);
play(game, {
  hero: "kael",
  form: values.form,
  stage: values.stage,
  seconds: 420,
  seed: Number(values.seed),
  bot: { ...player, think: (g, pad, seen) => { wrapLanded(); watch(); player.think(g, pad, seen); } },
});
const rows: string[] = [];
for (const band of [...blows.keys()].map(Number).sort((a, b) => a - b)) {
  const j = median(blows.get(String(band)) ?? []);
  const cells = ["fodder", "fighter", "guard", "brute", "flyer", "caster", "elite", "mini", "boss"].map((role) => {
    const hp = median(lives.get(`${band}|${role}`) ?? []);
    return hp ? `${role} ${(hp / j).toFixed(1)}` : "";
  });
  rows.push(`L${band}-${band + BAND - 1} J=${j.toFixed(0)}  ${cells.filter(Boolean).join("  ")}`);
}
console.log(rows.join("\n"));
await server.close();
