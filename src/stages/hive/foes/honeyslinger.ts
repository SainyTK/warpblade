import { floorWave, lob, paintedFoe } from "../../../game/enemies/moveset";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { FROST_LIGHT, TAR } from "../colors";
import { spillTar } from "../honey";

const GLOB: ShotSpec = { look: { style: "orb", ramp: TAR, size: 4.5 }, speed: 0, hit: 12, gravity: 460, life: 3 };
const FLIGHT = 0.85;
const POOL = { half: 26, seconds: 4.5 } as const;
const LADLE = [22, 28] as const;
const FLOOD = { speed: 150, reach: 84, tall: 14, half: 7, hit: 14, ramp: TAR } as const;

const sling = (e: Enemy): void =>
  lob(e, { ...GLOB, ends: (x) => spillTar(x, POOL.half, POOL.seconds) }, LADLE, hero.x, FLIGHT);

function flood(e: Enemy): void {
  floorWave(e, FLOOD, 1);
  floorWave(e, FLOOD, -1);
}

export const honeyslinger = paintedFoe({
  body: { half: 9, tall: 33 },
  role: "caster",
  light: FROST_LIGHT,
  gait: { style: "march", speed: 32, keep: 138, back: 92 },
  attacks: [
    {
      id: "sling",
      color: "gold",
      reach: [56, 210],
      lift: 100,
      wind: 0.62,
      lasts: 0.4,
      rest: 0.7,
      cool: [1.8, 2.8],
      tracks: true,
      cues: [{ at: 0.02, play: sling }],
    },
    {
      id: "flood",
      color: "red",
      reach: [0, 56],
      wind: 0.8,
      lasts: 0.4,
      rest: 1.1,
      cool: [2, 3],
      cues: [{ at: 0.02, play: flood }],
      strikes: [{ from: 0, to: 0.12, box: [-18, -20, 18, 0], hit: 14 }],
    },
  ],
});
