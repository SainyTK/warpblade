import { addObject, formRamp, strikeAround, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { openWound } from "../shared/wounds";
import { PETAL_CAP } from "./spread";

const SECONDS = { plain: 3, long: 4.5 } as const;
const RADIUS = 48;
const EVERY = 0.6;
const POWER = 0.35;
const DRAW_IN = 150;
const CHEST = 16;
const PETALS = 4;

function drawIn(dt: number): void {
  for (const e of game.enemies) {
    if (e.rank !== "minion" || e.hp <= 0 || Math.abs(e.x - hero.x) > RADIUS * 1.6) {
      continue;
    }
    e.x += Math.sign(hero.x - e.x) * Math.min(Math.abs(hero.x - e.x), DRAW_IN * dt);
  }
}

/** petals circle her while she fights, and every foe they touch takes a wound */
export function petalStorm(): void {
  let left: number = tech("sa_pb_storm") > 0 ? SECONDS.long : SECONDS.plain;
  let next = 0;
  sfx.spell("frost");
  addObject({
    tag: "petalStorm",
    step(dt) {
      left -= dt;
      next -= dt;
      if (tech("sa_pb_storm") > 1) {
        drawIn(dt);
      }
      if (next <= 0) {
        next = EVERY;
        const ramp = formRamp();
        vfx({ kind: "ring", x: hero.x, y: hero.y - CHEST, ramp, radius: RADIUS, life: EVERY * 0.8, bend: 0.15 });
        for (let i = 0; i < PETALS; i++) {
          const turn = left * 3 + (i / PETALS) * Math.PI * 2;
          const x = hero.x + Math.cos(turn) * RADIUS * 0.8;
          const y = hero.y - CHEST + Math.sin(turn) * RADIUS * 0.4;
          vfx({ kind: "book", book: "petals", x, y, ramp, size: 14, life: EVERY, alpha: 0.85 });
        }
        const hits = strikeAround(
          hero.x,
          hero.y - CHEST,
          RADIUS,
          { power: POWER, weight: "light" },
          { kind: "skill", move: "petalStorm" },
        );
        for (const { foe } of hits) {
          openWound(foe, 1, PETAL_CAP);
        }
      }
      return left > 0;
    },
  });
}
