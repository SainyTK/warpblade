import { DEPTH, FOREGROUND, PLATE_FW } from "../constants/depth";
import { RES, W } from "../constants/stage";
import { stageAreaShare, stageRight } from "../game/adventure";
import { scene, shownWorld } from "./scenery";
import { edgeThinning } from "./sideRoom";
import { composeFront, composeStrip, holdWorld, placeAt, scrollPixels, scrollWorld } from "./world";

const FAR_TO_NEAR = [DEPTH.sky, DEPTH.far, DEPTH.mid, DEPTH.near, DEPTH.floor] as const;

export function moveWorld(cameraX: number, travel: number, areaShare: number): void {
  const { def, arena } = scene();
  if (arena) holdWorld();
  else scrollWorld(cameraX, travel, (def.skyTravel ?? 0) * areaShare);
}

export function drawWorld(cameraX: number, t: number): void {
  const { def, k, arena } = scene();
  const { world, leaving, fade } = shownWorld();
  moveWorld(cameraX, stageRight() - W, stageAreaShare());
  for (const depth of FAR_TO_NEAR) {
    const strip = world.strips[depth];
    const old = leaving?.strips[depth];
    if (old) composeStrip(old, scrollPixels(depth), fade, "leaving");
    if (strip) composeStrip(strip, scrollPixels(depth), fade, leaving ? "arriving" : "all");
    placeAt(depth);
    def.live?.(depth, t, k, arena);
  }
}

export function drawForeground(cameraX: number): void {
  const { front } = shownWorld().world;
  if (front) composeFront(front, Math.round(cameraX * FOREGROUND.share * RES) % PLATE_FW, edgeThinning());
}
