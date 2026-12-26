import { tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HitSpec, MoveRun } from "../../../types/moves";
import { giveAnchor } from "../shared/anchors";
import { swordsOut } from "../shared/sword";
import { openRift, openShortRift } from "./rifts";

const CHEST = 17;
const GYRE = { hold: 30, rift: 74, spun: 0.3 } as const;

export function openThreads(): void {
  const rank = tech("k_rift_threads");
  if (rank === 0) {
    return;
  }
  const swords = swordsOut();
  for (const { x, y } of swords) {
    openRift({ x: hero.x, y: hero.y - CHEST }, { x, y });
  }
  if (rank > 1) {
    giveAnchor(swords.length);
  }
}

export const gyreShape = (spec: HitSpec): HitSpec =>
  tech("k_rift_gyre") > 0 ? { ...spec, push: undefined, pull: GYRE.hold } : spec;

export function spinOut(run: MoveRun): void {
  if (tech("k_rift_gyre") < 2 || run.id !== "crescent" || run.t < GYRE.spun) {
    return;
  }
  openShortRift(hero.x, hero.y - CHEST, 1, GYRE.rift);
  openShortRift(hero.x, hero.y - CHEST, -1, GYRE.rift);
}
