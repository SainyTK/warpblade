import { runWorker } from "../growth";
import type { FightPlan, FightPlanRequest } from "./types";

export const planFights = (request: FightPlanRequest): Promise<FightPlan[]> =>
  runWorker<FightPlanRequest, FightPlan[]>(new URL("./planWorker.ts", import.meta.url), request);
