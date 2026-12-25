import { loadGame } from "./load.ts";

const { game, server } = await loadGame("?stage=prologue");
console.log(Object.keys(game.combat).length, game.state.hero.x);
await server.close();
