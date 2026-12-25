import { BOTS } from "../bots/index.ts";
import { loadGame } from "../load.ts";
import { play } from "../play.ts";
import type { Job } from "./jobs.ts";

const jobs = JSON.parse(process.argv[2] ?? "[]") as Job[];
const { game, server } = await loadGame("?stage=prologue");
for (const job of jobs) {
  const { every, moves, counts, ...line } = play(game, { ...job, bot: BOTS[job.bot] });
  process.stdout.write(`${JSON.stringify({ ...line, executions: moves.execute ?? 0 })}\n`);
}
await server.close();
