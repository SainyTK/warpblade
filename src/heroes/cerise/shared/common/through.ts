import { formRamp, strike, tech } from "../../../../combat";
import { hero } from "../../../../game/state";
import { moveHeroX } from "../../../../game/terrain";
import type { Enemy } from "../../../../types/enemy";
import { vfx } from "../../../../vfx";
import { fillTempo, tempoCap } from "../tempo";

const FARTHER = { reach: 84, power: 2.4, high: 38, chest: 17, width: 9 } as const;

export function runFarther(met: Enemy, behind: number): number {
  const rank = tech("ce_through");
  if (rank === 0) {
    return behind;
  }
  const to = moveHeroX(hero.x, hero.y, behind + hero.face * FARTHER.reach);
  strike(
    [Math.min(hero.x, to), hero.y - FARTHER.high, Math.max(hero.x, to), hero.y],
    { power: FARTHER.power, breaks: 1, push: 40 },
    { kind: "core", move: "runThrough", but: new Set([met]) },
  );
  const y = hero.y - FARTHER.chest;
  vfx({ kind: "line", x: hero.x, y, toX: to, toY: y, width: FARTHER.width, ramp: formRamp(), life: 0.26 });
  if (rank > 1) {
    fillTempo(tempoCap());
  }
  return to;
}
