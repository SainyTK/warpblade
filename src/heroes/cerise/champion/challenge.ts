import { addObject, doAt, formRamp, refuseCore, start, tech } from "../../../combat";
import { enemyCenter, walks } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import { clampHeroX } from "../../../game/terrain";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { foeAhead, nameRival, rivalOf } from "./rival";

const BESIDE = 28;
const PULL_SECONDS = 0.2;
const DAZE = { short: 0.8, long: 1.4 } as const;
const CHEST = 20;

export function pullRival(rival: Enemy, daze: number): void {
  const fromX = rival.x;
  const fromY = rival.y;
  const toX = clampHeroX(hero.x + hero.face * BESIDE);
  const toY = walks(rival) ? rival.y : hero.y - CHEST;
  let t = 0;
  const [cx, cy] = enemyCenter(rival);
  vfx({ kind: "line", x: cx, y: cy, toX: hero.x, toY: hero.y - CHEST, width: 3, ramp: formRamp(), life: 0.24 });
  addObject({
    tag: "challenge",
    step(dt) {
      t = Math.min(PULL_SECONDS, t + dt);
      const k = t / PULL_SECONDS;
      rival.x = fromX + (toX - fromX) * k;
      rival.y = fromY + (toY - fromY) * k;
      rival.vx = 0;
      if (t >= PULL_SECONDS) {
        rival.stun = Math.max(rival.stun, daze);
        rival.duel.tell = null;
        return false;
      }
      return rival.hp > 0;
    },
  });
  sfx.chime(2);
}

function challenge(): void {
  const rival = rivalOf();
  if (rival) {
    pullRival(rival, tech("ce_c_challenge") > 0 ? DAZE.long : DAZE.short);
  }
}

export function pressChallenge(): boolean {
  if (!rivalOf() && tech("ce_c_challenge") > 1) {
    const ahead = foeAhead();
    if (ahead) {
      nameRival(ahead);
    }
  }
  if (!rivalOf()) {
    refuseCore();
    return true;
  }
  return start("challenge");
}

export const CHALLENGE: MoveDef = {
  name: "Challenge",
  button: "skill",
  energy: 35,
  time: 0.46,
  cancel: 0.3,
  gravity: 0.2,
  always: true,
  turns: false,
  frames: [
    { at: 0, frame: "challengeA", squash: [0.94, 1.06] },
    { at: 0.12, frame: "challengeB", squash: [1.08, 0.94] },
  ],
  cues: [doAt(0.14, challenge)],
};
