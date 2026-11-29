import { parentPort, workerData } from "node:worker_threads";
import { gameBundle, installBrowserStubs, loadGame } from "../growth";
import { fightPlans } from "./fightPlans";
import type { FightPlanRequest } from "./types";

const request = workerData as FightPlanRequest;
installBrowserStubs();
const game = await loadGame((await gameBundle(request.root)).file);
parentPort?.postMessage(fightPlans(game, request.stages, request.kinds));
