import { paintedFoe } from "../../../game/enemies/moveset";
import { fxRng, hero, particles } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { FROST_LIGHT } from "../colors";

const TRAIL_CHANCE = 0.5;
const DIVES_FROM = 52;

function trail(e: Enemy): void {
  if (e.state === "swipe" && fxRng.chance(TRAIL_CHANCE)) {
    particles.spawn(PK.MOTE, e.x - e.face * 14, e.y + fxRng.range(-5, 5), -e.face * 30, 0, 0.3, {
      col: FROST_LIGHT,
      size: 1,
    });
  }
}

export const hornetlancer = paintedFoe({
  body: { half: 11, tall: 26 },
  role: "flyer",
  light: FROST_LIGHT,
  gait: { style: "float", speed: 96, height: 0, orbit: 118, bob: 4 },
  attacks: [
    {
      id: "charge",
      color: "red",
      reach: [72, 190],
      lift: 34,
      wind: 0.74,
      lasts: 0.6,
      rest: 1,
      cool: [1.8, 2.8],
      lean: -26,
      pushes: [{ from: 0, to: 0.52, vx: 350, vy: 0 }],
      strikes: [{ from: 0, to: 0.52, box: [-8, -8, 27, 9], hit: 17 }],
    },
    {
      id: "jab",
      color: "gold",
      reach: [0, 66],
      lift: 44,
      wind: 0.5,
      lasts: 0.36,
      rest: 0.8,
      cool: [1.2, 2],
      lean: -24,
      when: (e) => e.duel.attacks % 3 !== 0,
      pushes: [{ from: 0, to: 0.18, home: 270 }],
      strikes: [{ from: 0, to: 0.2, box: [-6, -7, 26, 8], hit: 13 }],
    },
    {
      id: "dive",
      color: "gold",
      reach: [0, 90],
      lift: 150,
      wind: 0.5,
      lasts: 0.42,
      rest: 0.8,
      cool: [1.4, 2.2],
      lean: -30,
      when: (e) => hero.y - e.y > DIVES_FROM,
      pushes: [{ from: 0, to: 0.28, home: 260 }],
      strikes: [{ from: 0, to: 0.28, box: [-4, -7, 20, 17], hit: 13 }],
    },
  ],
  always: trail,
  more: { material: "armour" },
});
