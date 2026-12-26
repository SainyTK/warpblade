import { strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { Landed } from "../../../types/moves";
import { PLAIN_TAG } from "../shared/blows";
import { momentumPower } from "../shared/momentum";
import { leaveEcho } from "./echoes";
import { slashFrom } from "./look";

const BESIDE = 20;
const CHEST = 18;
const STEP = { radius: 30, power: 1, breaks: 0.5, push: 20 } as const;

export function echoStep(hit: Landed): void {
  const rank = tech("za_mir_steps");
  if (rank === 0) {
    return;
  }
  const side = Math.sign(hero.x - hit.foe.x) || -hero.face;
  const m = leaveEcho(hit.foe.x + side * BESIDE, hero.y, -side, "airB");
  if (rank < 2) {
    return;
  }
  slashFrom(m, STEP.radius, 200, -160, 12);
  strikeAround(
    m.x,
    m.y - CHEST,
    STEP.radius,
    { power: STEP.power * momentumPower(), breaks: STEP.breaks, push: STEP.push, tag: PLAIN_TAG },
    { kind: "core", move: "echoStep" },
  );
}
