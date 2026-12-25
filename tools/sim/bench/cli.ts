import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { dealJobs, type Job, jobsOf, listOf, type Result, seedsOf } from "./jobs.ts";
import { benchTable } from "./table.ts";

const MOST_WORKERS = 6;
const WORKER = fileURLToPath(new URL("./worker.ts", import.meta.url));

const { values } = parseArgs({
  options: {
    hero: { type: "string", default: "kael" },
    forms: { type: "string", default: "base,riftdancer,prism" },
    stages: { type: "string", default: "prologue" },
    bots: { type: "string", default: "mash,casual,thinker" },
    seeds: { type: "string", default: "1-3" },
    workers: { type: "string", default: String(MOST_WORKERS) },
    json: { type: "boolean", default: false },
  },
});

function runWorker(jobs: readonly Job[]): Promise<Result[]> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [WORKER, JSON.stringify(jobs)], { stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`a bench worker stopped with code ${code}`));
        return;
      }
      resolve(
        out
          .split("\n")
          .filter(Boolean)
          .map((line) => JSON.parse(line) as Result),
      );
    });
  });
}

const jobs = jobsOf(
  values.hero,
  listOf(values.forms),
  listOf(values.stages),
  listOf(values.bots),
  seedsOf(values.seeds),
);
const workers = Math.min(MOST_WORKERS, Number(values.workers));
const started = performance.now();
const hands = await Promise.all(dealJobs(jobs, workers).map(runWorker));
const order = new Map(jobs.map((job, i) => [`${job.bot}|${job.stage}|${job.form}|${job.seed}`, i]));
const results = hands
  .flat()
  .sort((a, b) => (order.get(`${a.bot}|${a.stage}|${a.form}|${a.seed}`) ?? 0) - (order.get(`${b.bot}|${b.stage}|${b.form}|${b.seed}`) ?? 0));
console.log(values.json ? JSON.stringify(results) : benchTable(results));
console.log(`${results.length} runs in ${Math.round((performance.now() - started) / 100) / 10} s`);
