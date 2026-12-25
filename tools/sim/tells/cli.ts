import { parseArgs } from "node:util";
import { loadGame } from "../load.ts";
import { castList } from "./cast.ts";
import { listTells } from "./list.ts";
import { standFoe } from "./stand.ts";
import { type TellReport, watchFoe } from "./watch.ts";

const { values } = parseArgs({
  options: {
    seconds: { type: "string", default: "30" },
    only: { type: "string" },
    all: { type: "boolean", default: false },
  },
});

const { game, server } = await loadGame("?stage=prologue");
game.state.setCharacter(game.roster.CHARACTERS.find((c: { id: string }) => c.id === "kael"));
game.menu.closeMenu?.();
const actors = castList(game).filter((a) => !values.only || a.label.includes(values.only));
const reports: (TellReport & { label: string })[] = [];
for (const actor of actors) {
  const { foe, onStep } = standFoe(game, actor);
  reports.push({ ...watchFoe(game, foe, Number(values.seconds), onStep), label: actor.label });
}
const faults = listTells(reports, values.all);
await server.close();
process.exit(faults ? 1 : 0);
