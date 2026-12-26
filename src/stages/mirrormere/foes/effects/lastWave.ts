import { GROUND } from "../../../../constants/stage";
import { disc, ellipseRing, glow, place, polygon } from "../../../../engine/frame";
import { floorWave } from "../../../../game/enemies/moveset";
import { game, lights } from "../../../../game/state";
import { shake } from "../../../../game/world";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import type { FloorWave } from "../../../../types/foeMoves";
import { grain } from "../../../../utils/grain";
import { WATER } from "../../colors";

const SWELL = { seconds: 1, half: 26, rise: 13, steps: 14 } as const;
const WAVE: FloorWave = { speed: 185, reach: 170, tall: 13, half: 9, hit: 11, ramp: WATER };

function drawSwell(x: number, k: number, t: number): void {
  const half = SWELL.half * (0.6 + 0.4 * k);
  place(x, GROUND);
  for (let row = 0; row < 3; row++) {
    ellipseRing(0, 0, half * (1.5 - ((t * 0.9 + row / 3) % 1)), 3.6, WATER[3], 0.6);
  }
  const crest = (grow: number): (readonly [number, number])[] => {
    const top = Array.from({ length: SWELL.steps + 1 }, (_, i): readonly [number, number] => {
      const u = (i / SWELL.steps) * 2 - 1;
      return [u * half, -SWELL.rise * k * grow * (1 - u * u) - Math.sin(t * 16 + i) * 0.8 * k];
    });
    return [[-half, 1], ...top, [half, 1]];
  };
  polygon(crest(1.12), WATER[4]);
  polygon(crest(1), WATER[2]);
  polygon(crest(0.55), WATER[1]);
  for (let i = 0; i < 6; i++) {
    const rise = (t * 1.8 + grain(i, 4)) % 1;
    disc((grain(i, 8) - 0.5) * half * 1.4, -rise * 18, 1.4 * (1 - rise), WATER[4], 0.9);
  }
  glow(0, -4, 40, WATER[2], 0.3 + 0.4 * k);
  place();
}

export function lastWave(e: Enemy): void {
  const { x } = e;
  let t = 0;
  game.fx.push({
    update(dt) {
      t += dt;
      if (t < SWELL.seconds) {
        return true;
      }
      e.x = x;
      floorWave(e, WAVE, 1, 6);
      floorWave(e, WAVE, -1, 6);
      lights.add(x, GROUND - 10, 60, WATER[3], 0.8, 0.3);
      shake(0.2, 2.6);
      sfx.boom();
      return false;
    },
    draw: () => drawSwell(x, t / SWELL.seconds, t),
  });
}
