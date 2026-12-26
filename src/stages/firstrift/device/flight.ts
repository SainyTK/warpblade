import { breakFoe } from "../../../combat/duel";
import { GROUND } from "../../../constants/stage";
import { glow, glowLine, hairline, place } from "../../../engine/frame";
import { stageLeft, stageRight } from "../../../game/adventure";
import { dealDamage } from "../../../game/damage";
import { enemyBox } from "../../../game/enemies/enemy";
import { fxRng, game, lights, particles, progress } from "../../../game/state";
import { boxHit, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { WHITE } from "../../../utils/color";
import { RAMPS, vfx } from "../../../vfx";
import { RIFT, RIFT_LIGHT } from "../colors";
import { drawSword } from "../sword";

const HEIGHT = 17;
const RISE = 0.09;
const FLIGHT = { speed: 560, range: 330, back: 26, lead: 10, tall: 15 } as const;
const BLOW = { power: 4.2, breaks: 3, push: 170, launch: -110 } as const;
const SPLINTERS = 14;

function shatter(x: number, y: number): void {
  for (let i = 0; i < SPLINTERS; i++) {
    particles.spawn(PK.SHARD, x, y, fxRng.range(-120, 120), -fxRng.range(0, 140), 0.5, {
      col: RIFT[3 + (i % 3)],
      size: 1.4,
    });
  }
  vfx({ kind: "book", book: "shards", x, y, ramp: RAMPS.crystal, size: 60, life: 0.32 });
  lights.add(x, y, 60, RIFT_LIGHT, 0.7, 0.35);
  sfx.shatter(1.2);
}

function pierce(e: Enemy, face: number): void {
  dealDamage(e, progress.stats.ad * BLOW.power, {
    source: "Stage",
    fromX: e.x - face * FLIGHT.back,
    kx: face * BLOW.push,
    launch: BLOW.launch,
    heavy: true,
  });
  if (e.hp > 0) {
    breakFoe(e, BLOW.breaks);
  }
  shake(0.1, 1.8);
}

export function sendSword(from: number, face: number): void {
  let x = from;
  let t = 0;
  const struck = new Set<Enemy>();
  const height = (): number => GROUND - HEIGHT * Math.min(1, t / RISE);
  sfx.warp();
  sfx.lunge();
  vfx({ kind: "ring", x, y: GROUND - 10, ramp: RAMPS.crystal, radius: 34, life: 0.28, bend: 0.6 });
  game.fx.push({
    update(dt) {
      t += dt;
      if (t < RISE) {
        return true;
      }
      x += face * FLIGHT.speed * dt;
      const y = height();
      const tail = x - face * FLIGHT.back;
      const box = [
        Math.min(tail, x) - FLIGHT.lead,
        y - FLIGHT.tall,
        Math.max(tail, x) + FLIGHT.lead,
        y + FLIGHT.tall,
      ] as const;
      for (const e of game.enemies.filter((o) => o.hp > 0 && !struck.has(o) && boxHit(box, enemyBox(o)))) {
        struck.add(e);
        pierce(e, face);
      }
      const gone = Math.abs(x - from) > FLIGHT.range || x < stageLeft() || x > stageRight();
      if (gone) {
        shatter(x, y);
      }
      return !gone;
    },
    draw() {
      place();
      const y = height();
      const turned = Math.min(1, t / RISE);
      const angle = face > 0 ? (Math.PI / 2) * (1 - turned) : Math.PI / 2 + (Math.PI / 2) * turned;
      drawSword("old", { x: x + face * 12, y, angle });
      for (const [lift, long] of [
        [-3, 70],
        [0, 110],
        [3, 60],
      ] as const) {
        hairline(x - face * long, y + lift, x - face * 14, y + lift, lift ? RIFT[3] : WHITE, (u) => u * 0.9);
      }
      glowLine(x - face * 90, y, x, y, 14, RIFT[3], 0.6);
      glow(x, y, 30, RIFT[4], 0.7);
    },
  });
}
