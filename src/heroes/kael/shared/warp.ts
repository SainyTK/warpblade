import { formRamp, ghost, strikeFoe, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { safeHeroDestination } from "../../../game/terrain";
import { surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Landed } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { foesOnLine, type ThrownSword } from "./sword";

const CHEST = 17;
const HALF_WIDTH = 13;
const LINE_POWER = 2.1;
const FAR_POWER = 0.9;
const FAR_AT = 150;
const SHELTER = 0.32;
const BESIDE = 16;

export interface WarpCut {
  from: readonly [number, number];
  to: readonly [number, number];
  hits: readonly Landed[];
}

function arrival(sword: ThrownSword): [number, number] {
  const side = sword.foe ? Math.sign(sword.x - hero.x) || hero.face : 0;
  const floor = surfaceBelow(sword.x, sword.y);
  const grounded = floor - sword.y < CHEST + 6;
  const { x, y } = safeHeroDestination(sword.x - side * BESIDE, grounded ? floor : sword.y + CHEST);
  return [x, y];
}

/** become the sword: be where it is, and cut everyone on the way */
export function warpTo(sword: ThrownSword, power = 1): WarpCut {
  const from: [number, number] = [hero.x, hero.y];
  const to = arrival(sword);
  const wide = HALF_WIDTH * (tech("k_wake") > 0 ? 2 : 1);
  const far = Math.min(1, Math.hypot(to[0] - from[0], to[1] - from[1]) / FAR_AT);
  const face = Math.sign(sword.x - from[0]) || hero.face;
  ghost(0.3);
  const line = foesOnLine(game.enemies, from[0], from[1] - CHEST, to[0], to[1] - CHEST, wide);
  Object.assign(hero, { x: to[0], y: to[1], vx: 0, vy: 0, face, ground: false });
  hero.inv = Math.max(hero.inv, SHELTER);
  const hits = line.flatMap((foe) => {
    const hit = strikeFoe(
      foe,
      { power: LINE_POWER + FAR_POWER * far, breaks: tech("k_wake") > 1 ? 2 : 1, push: 70 },
      { kind: "core", move: "warp", fromX: from[0], power },
    );
    return hit ? [hit] : [];
  });
  const ramp = formRamp();
  const y = CHEST;
  vfx({ kind: "line", x: from[0], y: from[1] - y, toX: to[0], toY: to[1] - y, width: wide * 0.9, ramp, life: 0.26 });
  vfx({ kind: "ring", x: to[0], y: to[1] - y, ramp, radius: 32, life: 0.26, bend: 0.6 });
  sfx.warp();
  sword.recall();
  return { from, to, hits };
}
