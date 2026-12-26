import type { HitSpec, Landed, MoveRun } from "../../../../types/moves";
import { freshImage, type ImageState, imageBegan, tickImage } from "./afterimage";
import { type DrawState, drawBegan, drawShape, freshDraw, tickDraw } from "./drawnCleave";
import { freshSky, type SkyState, skyLanded, skyShape } from "./skySteps";
import { type EdgeState, edgeLanded, edgeShape, freshEdge } from "./unbrokenEdge";
import { freshRush, type RushState, rushLanded, tickRush } from "./warpRush";

export { imageEnded as commonEnded } from "./afterimage";
export { breakGround } from "./breakingGround";
export { drawMeets as commonMeets } from "./drawnCleave";
export { settleSky as commonSettled } from "./skySteps";
export { rushFelled as commonFelled, rushPace } from "./warpRush";

export type CommonState = SkyState & RushState & DrawState & ImageState & EdgeState;

export const freshCommon = (): CommonState => ({
  ...freshSky(),
  ...freshRush(),
  ...freshDraw(),
  ...freshImage(),
  ...freshEdge(),
});

export function commonBegan(run: MoveRun): void {
  drawBegan(run);
  imageBegan(run);
}

export function commonShape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.def.hits?.includes(spec)) {
    return spec;
  }
  return edgeShape(drawShape(skyShape(spec, run), run), run);
}

export function commonLanded(hit: Landed): void {
  skyLanded(hit);
  rushLanded(hit);
  edgeLanded(hit);
}

export function commonTick(dt: number): void {
  tickRush(dt);
  tickDraw(dt);
  tickImage(dt);
}
