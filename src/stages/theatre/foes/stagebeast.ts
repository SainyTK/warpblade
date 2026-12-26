import { GROUND } from "../../../constants/stage";
import { clampStageX, summonFoe } from "../../../game/adventure";
import { paintedFoe } from "../../../game/enemies/moveset";
import { fxRng, game, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { LIGHTS, POWDER } from "../inks";
import { onFall } from "./onFall";

const CREW = { away: [-16, 16], xpShare: 0.2, scraps: 22 } as const;
const GALLOP = { seconds: 0.68, speed: 244 } as const;

function crewSpillsOut(e: Enemy): void {
  for (const away of CREW.away) {
    game.enemies.push(summonFoe("stringling", clampStageX(e.x + away, 12), GROUND, CREW.xpShare));
  }
  for (let i = 0; i < CREW.scraps; i++) {
    const [vx, vy] = [fxRng.range(-130, 130), -fxRng.range(40, 200)];
    particles.spawn(PK.SHARD, e.x + fxRng.range(-16, 16), GROUND - fxRng.range(8, 34), vx, vy, 0.8, {
      col: fxRng.pick([LIGHTS.beast, POWDER[2], POWDER[3]]),
      size: 1.4,
    });
  }
  sfx.shatter();
}

export const stagebeast = paintedFoe({
  body: { half: 30, tall: 46 },
  role: "brute",
  light: LIGHTS.beast,
  gait: { style: "march", speed: 32, keep: 48 },
  attacks: [
    {
      id: "bite",
      color: "gold",
      reach: [0, 72],
      wind: 0.7,
      lasts: 0.42,
      rest: 0.9,
      cool: [1.4, 2.2],
      lean: -10,
      pushes: [{ from: 0, to: 0.13, vx: 130 }],
      strikes: [{ from: 0.02, to: 0.18, box: [6, -40, 40, 0], hit: 18 }],
    },
    {
      id: "charge",
      color: "red",
      reach: [72, 180],
      weight: 0.7,
      wind: 0.95,
      lasts: GALLOP.seconds + 0.12,
      rest: 1.1,
      cool: [2.4, 3.4],
      lean: -16,
      pushes: [{ from: 0, to: GALLOP.seconds, vx: GALLOP.speed }],
      strikes: [{ from: 0, to: GALLOP.seconds, box: [-20, -40, 34, 0], hit: 21 }],
    },
  ],
  always: (e) => onFall(e, crewSpillsOut),
});
