import { FLOW } from "../../constants/growth";
import { flowMultiplier } from "../../utils/build";
import { feat } from "../feat";
import { progress } from "../state";
import { currentBuildStats } from "./stats";

/** Flow: the hero's own hits build stacks that multiply every source; time without a hit drains them, a hurt cuts them to three eighths */
export const flowDamage = (): number => flowMultiplier(progress.build.flow);

export function addFlow(stacks: number): void {
  const b = progress.build;
  const cap = currentBuildStats().flowCap;
  const was = b.flow;
  b.flow = Math.min(cap, b.flow + stacks);
  b.flowIdle = 0;
  if (was < cap && b.flow >= cap) feat({ kind: "flowFull" });
}

export function hurtFlow(): void {
  progress.build.flow = Math.floor(progress.build.flow * FLOW.keptOnHurt);
}

export function updateFlow(dt: number): void {
  const b = progress.build;
  b.flowIdle += dt;
  if (b.flowIdle > FLOW.grace) b.flow = Math.max(0, b.flow - FLOW.drainPerSecond * dt);
}
