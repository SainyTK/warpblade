import { ellipseRing, glow, hairline, place } from "../../../engine/frame";
import { enemyCenter } from "../../../game/enemies/enemy";
import { fxRng, game, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { SONG } from "../colors";

const MEND = { reach: 150, share: 0.3, notes: 5 } as const;
const THREAD = { seconds: 0.55, dip: 10, ring: 12 } as const;

function thread(singer: Enemy, friend: Enemy): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return t < THREAD.seconds;
    },
    draw() {
      place();
      const left = 1 - t / THREAD.seconds;
      const [fromX, fromY] = enemyCenter(singer);
      const [toX, toY] = enemyCenter(friend);
      const midX = (fromX + toX) / 2;
      const midY = Math.min(fromY, toY) - THREAD.dip;
      hairline(fromX, fromY, midX, midY, SONG[3], left);
      hairline(midX, midY, toX, toY, SONG[3], left);
      ellipseRing(toX, toY, THREAD.ring * (1.4 - left * 0.4), THREAD.ring * 0.5, SONG[3], left);
      glow(toX, toY, THREAD.ring * 1.6, SONG[2], 0.5 * left);
    },
  };
}

function notesOver(friend: Enemy): void {
  const [x, y] = enemyCenter(friend);
  for (let i = 0; i < MEND.notes; i++) {
    particles.spawn(PK.MOTE, x + fxRng.range(-8, 8), y, fxRng.range(-10, 10), -fxRng.range(24, 60), 0.6, {
      col: SONG[3],
      size: 0.9,
    });
  }
}

export function mendCourt(singer: Enemy): void {
  const friends = game.enemies.filter(
    (e) => e !== singer && e.hp > 0 && e.hp < e.max && e.rank === "minion" && Math.abs(e.x - singer.x) < MEND.reach,
  );
  for (const friend of friends) {
    friend.hp = Math.min(friend.max, friend.hp + friend.max * MEND.share);
    notesOver(friend);
    game.fx.push(thread(singer, friend));
  }
  sfx.chime(2);
}
