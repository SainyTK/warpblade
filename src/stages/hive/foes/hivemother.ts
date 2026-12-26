import { GROUND } from "../../../constants/stage";
import type { EnemyKind } from "../../../game/enemies/kinds/kind";
import { floorWave, lob, paintedFoe, phaseOf } from "../../../game/enemies/moveset";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { FoeCue, ShotSpec } from "../../../types/foeMoves";
import { RAMPS, vfx } from "../../../vfx";
import { abandonBrood, layRow } from "../brood";
import { GOLDEN, STING_LIGHT, TAR } from "../colors";
import { spillTar } from "../honey";

const LANDS = 0.6;
const SHOCK = { speed: 175, reach: 130, tall: 14, half: 8, hit: 14, ramp: GOLDEN } as const;
const MOUTH = [50, 64] as const;
const GLOB: ShotSpec = { look: { style: "orb", ramp: TAR, size: 5 }, speed: 0, hit: 12, gravity: 420, life: 3 };
const SPIT = { spread: 46, flight: 0.9, late: 0.12, pool: { half: 22, seconds: 4 } } as const;
const LAID = [
  [-58, 62],
  [-64, 58, 96],
  [-96, -52, 56, 100],
] as const;

const LAYS_EVERY = 3;

const mothers = new WeakSet<Enemy>();
const laidAfter = new WeakMap<Enemy, number>();

const mayLay = (e: Enemy): boolean => e.duel.attacks - (laidAfter.get(e) ?? 0) >= LAYS_EVERY;

function lay(e: Enemy): void {
  laidAfter.set(e, e.duel.attacks);
  layRow(e, LAID[phaseOf(e) - 1]);
}

function keepWatch(e: Enemy): void {
  if (mothers.has(e)) {
    return;
  }
  mothers.add(e);
  game.fx.push({
    update() {
      if (e.hp > 0) {
        return game.enemies.includes(e);
      }
      abandonBrood();
      return false;
    },
    draw() {},
  });
}

function crash(e: Enemy): void {
  floorWave(e, SHOCK, 1, 30);
  floorWave(e, SHOCK, -1, 30);
  vfx({ kind: "book", book: "groundWave", x: e.x, y: GROUND, ramp: RAMPS.amber, size: 96, life: 0.36 });
  shake(0.4, 4.5);
  sfx.boom();
}

const glob = (i: number): FoeCue => ({
  at: 0.02 + i * SPIT.late,
  play: (e) =>
    lob(
      e,
      { ...GLOB, ends: (x) => spillTar(x, SPIT.pool.half, SPIT.pool.seconds) },
      MOUTH,
      hero.x + (i - 1) * SPIT.spread,
      SPIT.flight,
    ),
});

const claws: FoeCue = {
  at: 0.03,
  play: (e) => {
    for (const lift of [18, 28, 38]) {
      vfx({
        kind: "arc",
        x: e.x + e.face * 22,
        y: e.y - lift,
        face: e.face,
        ramp: RAMPS.violet,
        radius: 42,
        from: -110,
        to: 50,
        width: 6,
        squash: 0.65,
        life: 0.24,
      });
    }
  },
};

const mother = paintedFoe({
  body: { half: 27, tall: 82 },
  role: "brute",
  light: STING_LIGHT,
  gait: { style: "march", speed: 22, keep: 54 },
  attacks: [
    {
      id: "rake",
      color: "gold",
      reach: [0, 82],
      wind: 0.64,
      lasts: 0.4,
      rest: 0.75,
      cool: [1.3, 2.1],
      lean: -8,
      pushes: [{ from: 0, to: 0.14, vx: 120 }],
      strikes: [{ from: 0.02, to: 0.2, box: [0, -50, 66, 0], hit: 17 }],
      cues: [claws],
    },
    {
      id: "sting",
      color: "red",
      reach: [50, 150],
      wind: 0.74,
      lasts: 0.5,
      rest: 0.9,
      cool: [1.6, 2.4],
      lean: -20,
      pushes: [{ from: 0, to: 0.2, vx: 260 }],
      strikes: [{ from: 0, to: 0.3, box: [0, -24, 77, 0], hit: 20 }],
    },
    {
      id: "honey",
      color: "gold",
      reach: [70, 260],
      wind: 0.62,
      lasts: 0.6,
      rest: 0.7,
      cool: [1.8, 2.6],
      cues: [glob(0), glob(1), glob(2)],
    },
    {
      id: "lay",
      color: "gold",
      reach: [0, 260],
      weight: 1.6,
      wind: 0.7,
      lasts: 0.5,
      rest: 0.6,
      cool: [1.2, 2],
      when: mayLay,
      cues: [{ at: 0.02, play: lay }],
    },
    {
      id: "drop",
      color: "red",
      phase: 2,
      reach: [60, 240],
      wind: 0.85,
      lasts: 1.2,
      rest: 1,
      cool: [2, 3],
      leap: { height: 78, until: LANDS },
      strikes: [{ from: LANDS - 0.1, to: LANDS + 0.12, box: [-50, -44, 52, 0], hit: 22 }],
      cues: [{ at: LANDS, play: crash }],
    },
  ],
  always: keepWatch,
});

const laying = (e: Enemy): boolean => mother.artClips?.(e)[0]?.startsWith("lay") ?? false;

export const hivemother: EnemyKind = {
  ...mother,
  duel: { ...mother.duel, pick: (e) => (laying(e) ? null : (mother.duel.pick?.(e) ?? null)) },
};
