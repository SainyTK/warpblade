import { ascended, strike, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed } from "../../../types/moves";
import { throwFoe } from "./crash";

const REACH = 90;
const PUSH = 220;
const PULL = -16;

function behind(spec: { push?: number; pull?: number }): Landed[] {
  const back = hero.x - hero.face * REACH;
  return strike(
    [Math.min(hero.x, back), hero.y - 70, Math.max(hero.x, back), hero.y + 4],
    { power: 0.6, ...spec, weight: "light" },
    { kind: "core", move: "yinYang" },
  );
}

export function pushBehind(): void {
  if (ascended("yu_yinyang")) {
    behind({ pull: PULL });
  }
}

export function pullBehind(): void {
  if (!ascended("yu_yinyang")) {
    return;
  }
  for (const { foe } of behind({ push: PUSH })) {
    throwFoe(foe, -hero.face);
  }
}

export function stepPush(): void {
  if (tech("yu_mi_step") === 0) {
    return;
  }
  const hits = strike(
    [hero.x - 22, hero.y - 40, hero.x + 22, hero.y + 4],
    { power: 0.5, push: 200, around: true, weight: "light" },
    { kind: "evade", move: "evade" },
  );
  for (const { foe } of hits) {
    throwFoe(foe, Math.sign(foe.x - hero.x));
  }
}
