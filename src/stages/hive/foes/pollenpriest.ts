import { enemyCenter } from "../../../game/enemies/enemy";
import { floorBlast, paintedFoe, shootFan } from "../../../game/enemies/moveset";
import { fxRng, game, hero, particles } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { PK } from "../../../types/particle";
import { RAMPS, vfx } from "../../../vfx";
import { POLLEN, POLLEN_LIGHT } from "../colors";

const PETALS: ShotSpec = { look: { style: "petal", ramp: POLLEN, size: 3.4 }, speed: 135, hit: 9, life: 2.4 };
const CENSER = [21, 10] as const;
const BLOOM = { half: 20, tall: 34, warn: 0.36, live: 0.16, hit: 13, ramp: POLLEN } as const;
const MEND = { reach: 150, share: 0.22, motes: 6 } as const;

const wounded = (e: Enemy): Enemy[] =>
  game.enemies.filter(
    (o) => o !== e && o.hp > 0 && o.hp < o.max && o.rank === "minion" && Math.abs(o.x - e.x) < MEND.reach,
  );

function mend(e: Enemy): void {
  const [fromX, fromY] = enemyCenter(e);
  for (const friend of wounded(e)) {
    friend.hp = Math.min(friend.max, friend.hp + friend.max * MEND.share);
    const [x, y] = enemyCenter(friend);
    vfx({ kind: "line", x: fromX, y: fromY, toX: x, toY: y, width: 3, ramp: RAMPS.rose, life: 0.4 });
    vfx({ kind: "ring", x, y, ramp: RAMPS.rose, radius: 18, life: 0.4 });
    for (let i = 0; i < MEND.motes; i++) {
      particles.spawn(PK.MOTE, x + fxRng.range(-8, 8), y + 8, 0, -fxRng.range(20, 50), 0.6, {
        col: POLLEN[3],
        size: 1,
      });
    }
  }
  sfx.chime();
}

export const pollenpriest = paintedFoe({
  body: { half: 9, tall: 28 },
  role: "caster",
  light: POLLEN_LIGHT,
  gait: { style: "float", speed: 50, height: 30, orbit: 112, bob: 5 },
  attacks: [
    {
      id: "petals",
      color: "gold",
      reach: [20, 200],
      lift: 150,
      wind: 0.58,
      lasts: 0.4,
      rest: 0.7,
      cool: [2, 3],
      tracks: true,
      cues: [{ at: 0.02, play: (e) => shootFan(e, PETALS, CENSER, 3, 0.55) }],
    },
    {
      id: "bless",
      color: "red",
      reach: [0, 220],
      lift: 150,
      weight: 2,
      wind: 0.8,
      lasts: 0.8,
      rest: 0.8,
      cool: [2.4, 3.4],
      when: (e) => wounded(e).length > 0,
      cues: [
        {
          at: 0.02,
          play(e) {
            mend(e);
            floorBlast(e, hero.x, BLOOM);
          },
        },
      ],
    },
  ],
});
