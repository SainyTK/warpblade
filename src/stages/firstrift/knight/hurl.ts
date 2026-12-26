import { GROUND } from "../../../constants/stage";
import { glow, glowLine, hairline, place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { eachStanding } from "../../../game/coopHooks";
import { hurtHero } from "../../../game/hurtHero";
import { game } from "../../../game/state";
import { boxHit, dust, heroBox, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { clamp } from "../../../utils/math";
import { RAMPS, vfx } from "../../../vfx";
import { RIFT } from "../colors";
import { drawSword } from "../sword";
import { warpFoe } from "../warp";
import { addSword, bladeOf, dropSword, type OutSword, swordsOf } from "./state";

const HAND = 24;
const CHEST = 20;
const EDGE = 16;
const FLY = { speed: 540, range: 190, hit: 14, half: 12, tall: 4 } as const;
const STANDS = 3;
const FADE = 0.25;
const LEAN = 0.14;
const BURIED = 5;
const SPIN = 26;
const FALL_FROM = { ahead: 10, up: 34, arc: 46 } as const;
const FALL_SECONDS = 0.26;
const FOLLOW = 0.12;

const lost = (e: Enemy): boolean => e.hp <= 0 || e.duel.broken > 0;

function plantedView(e: Enemy, sword: OutSword, t: number, gone: number, face: number): void {
  const fade = clamp(1 - gone / FADE);
  place();
  const beat = 0.6 + 0.4 * Math.sin(t * 12);
  drawSword(bladeOf(e), { x: sword.x, y: GROUND + 2, angle: Math.PI / 2 - face * LEAN, buried: BURIED, alpha: fade });
  glow(sword.x, GROUND - 14, 22, RIFT[3], 0.4 * beat * fade);
  glowLine(sword.x, GROUND - 40, sword.x, GROUND, 6, RIFT[4], 0.35 * fade);
}

function strikeFloor(x: number): void {
  dust(x, GROUND, 6);
  vfx({ kind: "sparks", x, y: GROUND - 3, ramp: RAMPS.crystal, count: 10, speed: 150, gravity: 360, life: 0.35 });
  shake(0.12, 1.8);
  sfx.block();
}

export function hurlSword(e: Enemy): void {
  const face = e.face;
  const y = e.y - CHEST;
  const sword: OutSword = { x: e.x + face * HAND, flying: true, taken: false };
  const start = sword.x;
  const damage = FLY.hit * e.power;
  let t = 0;
  let stood = 0;
  let gone = 0;
  let met = false;
  addSword(e, sword);
  sfx.swing(1.3);
  const land = (): void => {
    sword.flying = false;
    strikeFloor(sword.x);
  };
  const fly = (dt: number): void => {
    sword.x = clampStageX(sword.x + face * FLY.speed * dt, EDGE);
    eachStanding(() => {
      const box = [sword.x - FLY.half, y - FLY.tall, sword.x + FLY.half, y + FLY.tall] as const;
      if (!met && boxHit(box, heroBox())) {
        met = true;
        hurtHero(damage, sword.x - face * FLY.half);
      }
    });
    const stopped = clampStageX(sword.x + face, EDGE) === sword.x;
    if (Math.abs(sword.x - start) >= FLY.range || stopped) {
      land();
    }
  };
  game.fx.push({
    update(dt) {
      t += dt;
      if (sword.flying) {
        fly(dt);
      } else {
        stood += dt;
      }
      gone += sword.taken ? dt : 0;
      const over = lost(e) || stood > STANDS || gone > FADE;
      if (over) {
        dropSword(e, sword);
      }
      return !over;
    },
    draw() {
      if (!sword.flying) {
        plantedView(e, sword, t, gone, face);
        return;
      }
      place();
      drawSword(bladeOf(e), { x: sword.x + face * 14, y, angle: face > 0 ? 0 : Math.PI });
      hairline(sword.x - face * 60, y, sword.x - face * 14, y, RIFT[4], (u) => u * 0.9);
      glowLine(sword.x - face * 70, y, sword.x, y, 8, RIFT[3], 0.4);
    },
  });
}

export function hurlOver(e: Enemy, x: number, wind: number): void {
  const sword: OutSword = { x, flying: false, taken: false };
  const from = [e.x + e.face * FALL_FROM.ahead, e.y - FALL_FROM.up] as const;
  const face = Math.sign(x - e.x) || e.face;
  let t = 0;
  let gone = 0;
  game.fx.push({
    update(dt) {
      const before = t;
      t += dt;
      const leaves = wind - FALL_SECONDS;
      if (before < leaves && t >= leaves) {
        sword.flying = true;
        addSword(e, sword);
        sfx.swing(1.2);
      }
      if (before < wind && t >= wind) {
        strikeFloor(x);
      }
      if (t >= wind + FOLLOW) {
        sword.flying = false;
      }
      gone += sword.taken ? dt : 0;
      const over = lost(e) || t > wind + STANDS || gone > FADE;
      if (over) {
        dropSword(e, sword);
      }
      return !over;
    },
    draw() {
      if (t < wind - FALL_SECONDS) {
        return;
      }
      if (t >= wind) {
        plantedView(e, sword, t, gone, face);
        return;
      }
      const u = 1 - (wind - t) / FALL_SECONDS;
      const at = (k: number): readonly [number, number] => [
        from[0] + (x - from[0]) * k,
        from[1] + (GROUND - from[1]) * k - FALL_FROM.arc * 4 * k * (1 - k),
      ];
      place();
      const [sx, sy] = at(u);
      drawSword(bladeOf(e), { x: sx, y: sy, angle: Math.PI / 2 - face * LEAN - face * (1 - u) * SPIN * 0.25 });
      hairline(...at(Math.max(0, u - 0.3)), sx, sy, RIFT[4], (k) => k * 0.8);
      glow(sx, sy, 18, RIFT[3], 0.5);
    },
  });
}

export function warpToSword(e: Enemy): boolean {
  const sword = swordsOf(e).at(-1);
  if (!sword) {
    return false;
  }
  for (const other of swordsOf(e)) {
    other.taken = true;
  }
  warpFoe(e, sword.x, GROUND, CHEST, RAMPS.crystal);
  return true;
}
