import { addObject, formRamp, strikeAround, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { openWound } from "../shared/wounds";
import { petalCap } from "./cap";

const SECONDS = { plain: 3, long: 4.5 } as const;
const GARDEN_MORE = 2;
const RADIUS = 48;
const EVERY = 0.6;
const POWER = 0.35;
const DRAW_IN = 150;
const CHILL = 0.3;
const CHEST = 16;
const PETALS = 4;

interface Storm {
  seconds: number;
  at(): readonly [x: number, y: number];
  blow(foes: readonly Enemy[], dt: number): void;
}

function drawIn(dt: number): void {
  for (const e of game.enemies) {
    if (e.rank !== "minion" || e.hp <= 0 || Math.abs(e.x - hero.x) > RADIUS * 1.6) {
      continue;
    }
    e.x += Math.sign(hero.x - e.x) * Math.min(Math.abs(hero.x - e.x), DRAW_IN * dt);
  }
}

function drawPetals(x: number, y: number, left: number): void {
  const ramp = formRamp();
  vfx({ kind: "ring", x, y, ramp, radius: RADIUS, life: EVERY * 0.8, bend: 0.15 });
  for (let i = 0; i < PETALS; i++) {
    const turn = left * 3 + (i / PETALS) * Math.PI * 2;
    vfx({
      kind: "book",
      book: "petals",
      x: x + Math.cos(turn) * RADIUS * 0.8,
      y: y + Math.sin(turn) * RADIUS * 0.4,
      ramp,
      size: 14,
      life: EVERY,
      alpha: 0.85,
    });
  }
}

function blowStorm(storm: Storm): void {
  let left = storm.seconds;
  let next = 0;
  addObject({
    tag: "petalStorm",
    step(dt) {
      left -= dt;
      next -= dt;
      const [x, feet] = storm.at();
      const y = feet - CHEST;
      storm.blow(
        game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - x) < RADIUS),
        dt,
      );
      if (next <= 0) {
        next = EVERY;
        drawPetals(x, y, left);
        const hits = strikeAround(
          x,
          y,
          RADIUS,
          { power: POWER, weight: "light" },
          { kind: "skill", move: "petalStorm" },
        );
        for (const { foe } of hits) {
          openWound(foe, 1, petalCap());
        }
      }
      return left > 0;
    },
  });
}

function slow(foes: readonly Enemy[]): void {
  if (tech("sa_pb_garden") < 2) {
    return;
  }
  for (const foe of foes) {
    foe.chill = Math.max(foe.chill, CHILL);
  }
}

export function petalStorm(): void {
  const seconds: number = tech("sa_pb_storm") > 0 ? SECONDS.long : SECONDS.plain;
  sfx.spell("frost");
  blowStorm({
    seconds,
    at: () => [hero.x, hero.y],
    blow(_foes, dt) {
      if (tech("sa_pb_storm") > 1) {
        drawIn(dt);
      }
    },
  });
  if (tech("sa_pb_garden") > 0) {
    const spot = [hero.x, hero.y] as const;
    blowStorm({ seconds: seconds + GARDEN_MORE, at: () => spot, blow: slow });
  }
}
