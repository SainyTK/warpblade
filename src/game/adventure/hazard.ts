import { asNoFoe } from "../foeFx";
import { defense } from "./defense";

const hazard = () => defense?.stage.hazard;

export function resetStageHazard(): void {
  hazard()?.reset();
}

export function updateStageHazard(dt: number): void {
  asNoFoe(() => hazard()?.update(dt));
}

export function drawStageHazardBack(cameraX: number, t: number): void {
  hazard()?.drawBack?.(cameraX, t);
}

export function drawStageHazardFront(cameraX: number, t: number): void {
  hazard()?.drawFront?.(cameraX, t);
}
