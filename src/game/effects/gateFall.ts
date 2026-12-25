import { PAL } from "../../constants/palette";
import { RIFT_GATE } from "../../constants/riftGate";
import { GROUND } from "../../constants/stage";
import { glow, place } from "../../engine/frame";
import { blit } from "../../engine/sprite";
import type { Effect } from "../../types/effect";
import { PK } from "../../types/particle";
import { clamp, ease } from "../../utils/math";
import { gateSprite } from "../enemies/riftgate/gateSprite";
import { fxRng, game, particles } from "../state";

const S = PAL.shadow;
const MIDDLE = GROUND - RIFT_GATE.height / 2;
const BURST_STONES = 22;
const BURST_LIGHTS = 18;
const FLARE = 0.22;

function burst(x: number): void {
  for (let i = 0; i < BURST_STONES; i++)
    particles.spawn(
      PK.SHARD,
      x + fxRng.range(-14, 14),
      GROUND - fxRng.range(4, RIFT_GATE.height),
      fxRng.range(-120, 120),
      -fxRng.range(50, 190),
      fxRng.range(0.5, 1),
      { col: fxRng.pick([S[2], S[3], S[4]]), size: fxRng.range(1.2, 3) },
    );
  for (let i = 0; i < BURST_LIGHTS; i++)
    particles.spawn(
      PK.STREAK,
      x,
      MIDDLE + fxRng.range(-16, 16),
      fxRng.range(-190, 190),
      fxRng.range(-90, 60),
      fxRng.range(0.2, 0.45),
      { col: fxRng.pick([S[4], S[5]]) },
    );
}

export function createGateFall(x: number, face: number): Effect {
  let t = 0;
  burst(x);
  return {
    update(dt) {
      t += dt;
      return t < RIFT_GATE.fallSeconds;
    },
    draw() {},
    drawBack() {
      const u = t / RIFT_GATE.fallSeconds;
      const flare = clamp(1 - t / FLARE);
      const look = {
        rise: 1 - ease.outQuad(clamp((u - 0.6) / 0.4)),
        open: flare > 0 ? 0.6 + flare * 0.5 : 0,
        heat: 1,
        hurt: 1,
        topple: ease.outQuad(clamp(u / 0.65)),
        t: game.t,
      };
      blit(gateSprite(look), x, GROUND, face < 0);
      place();
      glow(x, MIDDLE, 30 + 60 * (1 - flare), S[5], 0.7 * clamp(1 - u * 1.8));
    },
  };
}

export function createGateFold(x: number, face: number, hurt: number): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return t < RIFT_GATE.foldSeconds;
    },
    draw() {},
    drawBack() {
      const u = t / RIFT_GATE.foldSeconds;
      const look = { rise: 1 - u * u, open: clamp(1 - u * 2), heat: 0, hurt, topple: 0, t: game.t };
      blit(gateSprite(look), x, GROUND, face < 0);
      place();
    },
  };
}
