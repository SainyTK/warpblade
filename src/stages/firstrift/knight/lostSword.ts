import { GROUND } from "../../../constants/stage";
import { glow, glowLine, hairline, place } from "../../../engine/frame";
import { phaseOf } from "../../../game/enemies/moveset";
import { fxRng, game, lights, particles } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { WHITE } from "../../../utils/color";
import { clamp } from "../../../utils/math";
import { RAMPS, vfx } from "../../../vfx";
import { RIFT, RIFT_LIGHT } from "../colors";
import { drawSword } from "../sword";
import { wake } from "./state";

const WAITS = 0.4;
const FALLS = 0.75;
const LINGERS = 0.8;
const HAND = { ahead: 5, up: 44 } as const;
const SKY = -30;
const MOTES = 40;
const REST = { after: 1.3, seconds: 14, rise: 0.8, buried: 6 } as const;

const watched = new WeakSet<Enemy>();

function takeIt(e: Enemy): void {
  wake(e);
  const x = e.x + e.face * HAND.ahead;
  const y = e.y - HAND.up;
  for (let i = 0; i < MOTES; i++) {
    particles.spawn(PK.MOTE, x + fxRng.range(-40, 40), GROUND - 1, 0, -fxRng.range(30, 140), fxRng.range(0.6, 1.3), {
      col: RIFT[3 + (i % 3)],
      size: 1.2,
    });
  }
  vfx({ kind: "ring", x, y, ramp: RAMPS.crystal, radius: 150, life: 0.6, bend: 1 });
  vfx({ kind: "book", book: "cross", x, y, ramp: RAMPS.crystal, size: 150, life: 0.4 });
  vfx({ kind: "impactFrame", life: 0.08 });
  lights.add(x, y, 150, RIFT_LIGHT, 1, 1);
  game.flash = Math.max(game.flash, 0.18);
  shake(0.5, 5);
  sfx.perfect();
  sfx.thunder();
}

function callHome(e: Enemy): void {
  let t = 0;
  let from = e.x;
  vfx({ kind: "hush", life: FALLS + 0.3, amount: 0.7 });
  sfx.ultimate(3);
  game.fx.push({
    update(dt) {
      const before = t;
      t += dt;
      from = e.x + e.face * HAND.ahead;
      if (before < FALLS && t >= FALLS) {
        takeIt(e);
      }
      return t < FALLS + LINGERS;
    },
    draw() {
      place();
      const after = clamp((FALLS + LINGERS - t) / LINGERS);
      const hand = e.y - HAND.up;
      glowLine(from, 0, from, GROUND, 26 * after, RIFT[3], 0.7 * after);
      glowLine(from, 0, from, GROUND, 8 * after, WHITE, 0.8 * after);
      for (const side of [-3, 0, 3]) {
        hairline(from + side * after, 0, from + side * after, GROUND, RIFT[5], 0.5 * after);
      }
      if (t < FALLS) {
        const u = (t / FALLS) ** 2;
        const y = SKY + (hand - SKY) * u;
        drawSword("lost", { x: from, y, angle: Math.PI / 2 });
        glow(from, y - 16, 40, RIFT[4], 0.8);
      }
    },
  });
}

function leaveSword(x: number): void {
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < REST.seconds;
    },
    draw() {},
    drawBack() {
      const k = clamp((t - REST.after) / REST.rise);
      if (k <= 0) {
        return;
      }
      place();
      drawSword("lost", { x, y: GROUND + 2 - (1 - k) * 26, angle: Math.PI / 2, buried: REST.buried * k, alpha: k });
      glow(x, GROUND - 18, 34, RIFT[3], (0.4 + 0.1 * Math.sin(t * 2)) * k);
      glowLine(x, 20, x, GROUND, 8, RIFT[4], 0.25 * k);
    },
  });
}

export function watchKnight(e: Enemy): void {
  if (watched.has(e)) {
    return;
  }
  watched.add(e);
  let called = false;
  let ready = 0;
  game.fx.push({
    update(dt) {
      if (e.hp <= 0) {
        leaveSword(e.x);
        return false;
      }
      ready += phaseOf(e) === 3 ? dt : 0;
      if (!called && ready > 0 && (e.state === "summon" || ready > WAITS)) {
        called = true;
        callHome(e);
      }
      return game.enemies.includes(e);
    },
    draw() {},
  });
}
