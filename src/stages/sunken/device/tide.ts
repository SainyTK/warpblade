import { ENEMIES } from "../../../constants/enemies";
import { GROUND } from "../../../constants/stage";
import { clampStageX } from "../../../game/adventure";
import { stageStrike } from "../../../game/devices";
import { fxRng, game, particles } from "../../../game/state";
import { shake } from "../../../game/world";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { clamp } from "../../../utils/math";
import { TIDE } from "../colors";
import { drawTide } from "./drawTide";

const WAVE = { speed: 300, reach: 270, tall: 34, body: 62, grows: 0.12, fades: 60, edge: 6 } as const;
const BLOW = { every: 46, back: 40, ahead: 6, power: 1.05, breaks: 1, push: 120, launch: 90 } as const;
const CARRY = { share: 0.95, heaviest: 0.8 } as const;
const SPRAY_A_SECOND = 90;

const lesser = (e: Enemy): boolean =>
  e.hp > 0 && e.rank === "minion" && !e.elite && ENEMIES[e.type].weight < CARRY.heaviest;

function carry(front: number, dir: number): void {
  for (const e of game.enemies) {
    const behind = (front - e.x) * dir;
    if (lesser(e) && behind > -BLOW.ahead && behind < WAVE.body && e.y > GROUND - WAVE.tall * 1.5) {
      e.vx = dir * WAVE.speed * CARRY.share;
    }
  }
}

function strikeAt(front: number, dir: number): void {
  const back = front - dir * BLOW.back;
  const tip = front + dir * BLOW.ahead;
  stageStrike(
    [Math.min(back, tip), GROUND - WAVE.tall, Math.max(back, tip), GROUND],
    { power: BLOW.power, breaks: BLOW.breaks, push: BLOW.push, launch: BLOW.launch },
    back,
  );
}

function spray(front: number, dir: number, tall: number): void {
  particles.spawn(PK.MOTE, front, GROUND - tall, dir * fxRng.range(20, 120), -fxRng.range(20, 90), 0.45, {
    col: fxRng.pick([TIDE[3], TIDE[4]]),
    size: fxRng.range(0.6, 1.3),
  });
}

export function sendTide(from: number, dir: number): void {
  let gone = 0;
  let blows = 0;
  let t = 0;
  const height = (): number => WAVE.tall * clamp(t / WAVE.grows) * clamp((WAVE.reach - gone) / WAVE.fades);
  const effect: Effect = {
    update(dt) {
      t += dt;
      gone += WAVE.speed * dt;
      const front = from + dir * gone;
      if (gone >= blows * BLOW.every) {
        blows++;
        strikeAt(front, dir);
      }
      carry(front, dir);
      if (fxRng.chance(dt * SPRAY_A_SECOND)) {
        spray(front, dir, height());
      }
      return gone < WAVE.reach && clampStageX(front, WAVE.edge) === front;
    },
    draw() {
      drawTide({ front: from + dir * gone, dir, tall: height(), body: Math.min(WAVE.body, gone + 12), t });
    },
  };
  game.fx.push(effect);
  shake(0.3, 3);
}
