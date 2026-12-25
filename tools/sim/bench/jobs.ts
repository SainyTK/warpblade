export interface Job {
  hero: string;
  form: string;
  stage: string;
  bot: string;
  seed: number;
  seconds: number;
}

export interface Result {
  hero: string;
  form: string;
  stage: string;
  bot: string;
  seed: number;
  outcome: string;
  stageSeconds: number;
  level: number;
  kills: number;
  falls: number;
  crystal: number;
  executions: number;
  asked: number;
  askedEarly: number;
  answered: number;
  hurt: number;
}

const RUN_SECONDS = 600;

export const listOf = (text: string): string[] => text.split(",").filter(Boolean);

export function seedsOf(text: string): number[] {
  const [from, to] = text.split("-").map(Number);
  return to === undefined ? [from] : Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export function jobsOf(hero: string, forms: string[], stages: string[], bots: string[], seeds: number[]): Job[] {
  return bots.flatMap((bot) =>
    stages.flatMap((stage) =>
      forms.flatMap((form) => seeds.map((seed) => ({ hero, form, stage, bot, seed, seconds: RUN_SECONDS }))),
    ),
  );
}

/** deal jobs out so every worker gets a like share of slow and fast runs */
export function dealJobs(jobs: readonly Job[], workers: number): Job[][] {
  const hands: Job[][] = Array.from({ length: Math.min(workers, jobs.length) }, () => []);
  jobs.forEach((job, i) => {
    hands[i % hands.length].push(job);
  });
  return hands;
}
