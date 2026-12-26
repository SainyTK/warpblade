import { formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { loadRounds } from "../shared/rounds";
import { FULL_MARKS, markFoe } from "./marks";
import { sinceShot } from "./pistol";

const DISARM = { after: 0.2, reach: 220, rounds: 2 } as const;

export function disarm(blow: FoeBlow): BlowAnswer {
  const foe = blow.foe;
  if (blow.red || !foe || sinceShot() > DISARM.after) {
    return null;
  }
  const ahead = (foe.x - hero.x) * hero.face;
  if (ahead < 0 || ahead > DISARM.reach) {
    return null;
  }
  const [x, y] = enemyCenter(foe);
  vfx({
    kind: "sparks",
    x,
    y,
    ramp: formRamp(),
    count: 9,
    face: -hero.face,
    angle: 40,
    spread: 120,
    speed: 160,
    life: 0.16,
    length: 3,
  });
  strikeFoe(foe, { power: 0.6, push: 60 }, { kind: "core", move: "disarm" });
  const rank = tech("ca_de_hand");
  if (rank > 0) {
    loadRounds(DISARM.rounds);
  }
  if (rank > 1) {
    markFoe(foe, FULL_MARKS);
  }
  return { kind: "counter" };
}
