import { GROUND } from "../../../constants/stage";
import { floorBlast, lob, paintedFoe } from "../../../game/enemies/moveset";
import { asFoe } from "../../../game/foeFx";
import { game, hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { ShotSpec } from "../../../types/foeMoves";
import { clamp } from "../../../utils/math";
import { TAR, VIOLET_LIGHT } from "../colors";
import { spillTar } from "../honey";

const JAR: ShotSpec = {
  look: { style: "bubble", ramp: TAR, size: 6 },
  speed: 0,
  hit: 13,
  gravity: 420,
  life: 3,
};
const FALL_SECONDS = 0.42;
const HANG = 12;
const SWAY = 24;
const POOL = { half: 24, seconds: 4 } as const;
const LAST_JAR = { half: 22, tall: 26, warn: 0.7, live: 0.14, hit: 13, ramp: TAR } as const;
const CLEAR_ABOVE = 34;

const carriers = new WeakSet<Enemy>();
const emptied = new WeakSet<Enemy>();

const breaks = (x: number): void => spillTar(x, POOL.half, POOL.seconds);

function letGo(e: Enemy): void {
  emptied.add(e);
  lob(e, { ...JAR, ends: (x) => breaks(x) }, [0, -HANG], e.x + clamp(hero.x - e.x, -SWAY, SWAY), FALL_SECONDS);
}

function dropLast(e: Enemy): void {
  asFoe(() => {
    floorBlast(e, e.x, LAST_JAR);
    breaks(e.x);
  }, e);
}

function carry(e: Enemy): void {
  if (carriers.has(e)) {
    return;
  }
  carriers.add(e);
  game.fx.push({
    update() {
      if (e.hp > 0) {
        return game.enemies.includes(e);
      }
      if (!emptied.has(e)) {
        dropLast(e);
      }
      return false;
    },
    draw() {},
  });
}

export const dronebomber = paintedFoe({
  body: { half: 11, tall: 20 },
  role: "flyer",
  light: VIOLET_LIGHT,
  gait: { style: "float", speed: 72, height: 52, orbit: 4, bob: 4 },
  first: [1, 2],
  attacks: [
    {
      id: "drop",
      color: "red",
      reach: [0, SWAY],
      lift: 150,
      wind: 0.72,
      lasts: 0.6,
      rest: 0.8,
      cool: [2, 3],
      when: (e) => hero.y - e.y > CLEAR_ABOVE && e.y < GROUND - CLEAR_ABOVE,
      cues: [{ at: 0.02, play: letGo }],
    },
  ],
  always(e) {
    carry(e);
    if (e.state === "drift") {
      emptied.delete(e);
    }
  },
});
