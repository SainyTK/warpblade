import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";
import { installShims } from "./shims.ts";
import { takeSlot } from "./slots.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

const MODULES = {
  heroes: "/src/heroes/index.ts",
  state: "/src/game/state.ts",
  step: "/src/game/step.ts",
  input: "/src/game/input.ts",
  run: "/src/game/run.ts",
  progress: "/src/game/progress.ts",
  adventure: "/src/game/adventure/index.ts",
  combat: "/src/combat/index.ts",
  menu: "/src/ui/menu/menuState.ts",
  roster: "/src/heroes/roster.ts",
  cards: "/src/utils/cards.ts",
  enemies: "/src/game/enemies/enemy.ts",
  hurt: "/src/combat/meet.ts",
  runEnd: "/src/game/runEnd.ts",
  training: "/src/game/training/index.ts",
  stages: "/src/stages/index.ts",
  kinds: "/src/game/enemies/kinds/index.ts",
  bossFight: "/src/game/bossFight/index.ts",
  miniBoss: "/src/game/miniBoss/index.ts",
  journey: "/src/game/journey/index.ts",
  bonds: "/src/store/bonds.ts",
} as const;

// biome-ignore lint/suspicious/noExplicitAny: the game's modules are read by name at run time
export type Game = Record<keyof typeof MODULES, any>;

export async function loadGame(query: string, everythingOpen = false): Promise<{ game: Game; server: ViteDevServer }> {
  await takeSlot();
  installShims(`${query}&foeart=off`);
  if (everythingOpen) {
    localStorage.setItem("warpblade-playtest", "1");
  }
  const server = await createServer({
    root: ROOT,
    configFile: false,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    define: { __APP_VERSION__: JSON.stringify("sim") },
  });
  const game = {} as Game;
  for (const [name, path] of Object.entries(MODULES)) {
    game[name as keyof Game] = await server.ssrLoadModule(path);
  }
  return { game, server };
}
