import { BOTS } from "./bots/index.ts";
import { loadGame } from "./load.ts";
import { play } from "./play.ts";
const { game, server } = await loadGame("?stage=prologue");
const byMove = new Map<string, number>();
let firstMax = 0;
const wrap = (): void => {
  const k = game.combat.kit();
  if (k.__w) return;
  k.__w = true;
  const own = k.landed;
  k.landed = (hit: { foe: { rank: string; title?: string; max: number }; move: string | null; kind: string; damage: number }) => {
    own?.(hit);
    if (hit.foe.rank !== "minion") {
      firstMax ||= hit.foe.max;
      const key = `${hit.kind}:${hit.move}`;
      byMove.set(key, (byMove.get(key) ?? 0) + hit.damage);
    }
  };
};
const bot = { ...BOTS.thinker, think(g: typeof game, pad: never, seen: never) { wrap(); BOTS.thinker.think(g, pad, seen); } };
const r = play(game, { hero: "kael", form: "base", stage: "prologue", seconds: 160, seed: 2, bot });
console.log("max", firstMax, r.fights, [...byMove].sort((a, b) => b[1] - a[1]).slice(0, 12));
await server.close();
