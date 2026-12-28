import { readFileSync } from "node:fs";
import { findBot } from "./bots/index.ts";
import { type Game, loadGame } from "./load.ts";
import { play } from "./play.ts";

const STEPS_PER_PICTURE = 2;
const LEAST_PICTURES = 2;
const SECONDS = 40;
const RUN_FRAMES = 12;
const INTERRUPTS: ReadonlySet<string> = new Set(["hurt", "down", "turn", "launch"]);

interface Shown {
  frame: string;
  move: unknown;
  pictures: number;
}

interface MotionReport {
  form: string;
  pictures: number;
  flashes: Record<string, number>;
  missing: string[];
  runOrder: number;
}

const sheetFrames = (form: string): Set<string> => {
  const [hero, name] = form.split("/");
  const path = new URL(`../../src/heroes/${hero}/art/${name}.json`, import.meta.url);
  return new Set(Object.keys(JSON.parse(readFileSync(path, "utf8")).frames));
};

const heroMoves = (game: Game, hero: string, form: string): Record<string, { name: string; frames: { frame: string }[] }> =>
  game.heroes.heroModule(hero).kits[form].moves;

const runIndex = (frame: string): number => Number(/^(?:run|bareRun)(\d+)$/.exec(frame)?.[1] ?? 0);

const follows = (before: number, after: number): boolean =>
  before === 0 || after === 0 || (after - before + RUN_FRAMES) % RUN_FRAMES <= 1;

export async function watchForm(game: Game, form: string, stage: string): Promise<MotionReport> {
  const [hero, name] = form.split("/");
  const { state, combat } = game;
  const known = sheetFrames(form);
  const flashes: Record<string, number> = {};
  const missing = new Set<string>();
  let steps = 0;
  let pictures = 0;
  let runOrder = 0;
  let before: Shown | null = null;
  let now: Shown | null = null;
  const look = (): void => {
    if (steps === 0 && name !== "base") {
      combat.takeForm(name);
    }
    if (steps++ % STEPS_PER_PICTURE || state.hero.form !== name) {
      return;
    }
    pictures++;
    const { frame } = combat.bodyView();
    const move = state.hero.run;
    if (!known.has(frame)) {
      missing.add(frame);
    }
    if (now && now.frame === frame && now.move === move) {
      now.pictures++;
      return;
    }
    const steady = now?.move === move && before?.move === move && !INTERRUPTS.has(frame);
    if (now && steady && now.pictures < LEAST_PICTURES && !runIndex(now.frame)) {
      const key = `${before?.frame} > ${now.frame} > ${frame}`;
      flashes[key] = (flashes[key] ?? 0) + 1;
    }
    if (now && !follows(runIndex(now.frame), runIndex(frame))) {
      runOrder++;
    }
    before = now;
    now = { frame, move, pictures: 1 };
  };
  for (const move of Object.values(heroMoves(game, hero, name))) {
    for (const { frame } of move.frames) {
      if (!known.has(frame)) {
        missing.add(`${move.name}: ${frame}`);
      }
    }
  }
  const bot = await findBot(hero);
  play(game, { hero, form: name, stage, seconds: SECONDS, seed: 11, bot, watch: look });
  return { form, pictures, flashes, missing: [...missing], runOrder };
}

const forms = process.argv.slice(2);
const { game, server } = await loadGame("?stage=prologue");
let faults = 0;
for (const form of forms) {
  const report = await watchForm(game, form, "prologue");
  faults += report.missing.length + report.runOrder + Object.keys(report.flashes).length;
  console.log(JSON.stringify(report));
}
await server.close();
process.exitCode = faults ? 1 : 0;
