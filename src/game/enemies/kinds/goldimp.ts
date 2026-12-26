import { COIN_GOLD } from "../../../constants/palette";
import type { Enemy } from "../../../types/enemy";
import { stageLeft, stageRight } from "../../adventure";
import { paintedFoe } from "../moveset";

const RUN = 128;
const TURN_AT = 46;
const NEVER = 1e6;

function flee(e: Enemy): void {
  if (e.state !== "walk") {
    return;
  }
  if ((e.face > 0 && e.x > stageRight() - TURN_AT) || (e.face < 0 && e.x < stageLeft() + TURN_AT)) {
    e.face = -e.face;
  }
  e.vx = e.face * RUN;
}

export const goldimp = paintedFoe({
  body: { half: 9, tall: 20 },
  role: "flyer",
  light: COIN_GOLD[3],
  gait: { style: "root" },
  always: flee,
  attacks: [
    { id: "taunt", color: "gold", reach: [NEVER, NEVER], wind: 1, lasts: 0.1, rest: 0.1, cool: [NEVER, NEVER] },
  ],
});
