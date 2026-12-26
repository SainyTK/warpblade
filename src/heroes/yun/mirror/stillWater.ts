import { addObject, formRamp, type HeroObject, objectsTagged, strikeAround, tech } from "../../../combat";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";

export const WATER_RADIUS = 70;
const SECONDS = 5;
const CHILL = 0.3;
const DRIFT = 26;
const PULSE = 0.5;
const FLAT = 0.25;
const OPEN = { power: 1.2, push: 180 } as const;
const TAG = "yun-water";

interface Pool extends HeroObject {
  x: number;
  y: number;
  left: number;
  longer: number;
}

const isPool = (o: HeroObject): o is Pool => o.tag === TAG && "x" in o;

const pools = (): Pool[] => objectsTagged(TAG).filter(isPool);

export const poolAt = (x: number): Pool | null => pools().find((p) => Math.abs(x - p.x) <= WATER_RADIUS) ?? null;

export const inStillWater = (): boolean => poolAt(hero.x) !== null;

export function stillWater(): void {
  let pulse = 0;
  const ramp = formRamp();
  strikeAround(hero.x, hero.y - 16, WATER_RADIUS * 0.6, OPEN, { kind: "skill", move: "stillWater" });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 6, ramp, radius: WATER_RADIUS, life: 0.4, bend: 0.4 });
  sfx.spell("frost");
  const pool: Pool = {
    tag: TAG,
    x: hero.x,
    y: hero.y,
    left: SECONDS,
    longer: 0,
    step(dt) {
      pool.left -= dt;
      if (tech("yu_mi_water") > 1) {
        pool.x = hero.x;
        pool.y = hero.y;
      }
      for (const e of game.enemies) {
        if (e.hp <= 0 || Math.abs(e.x - pool.x) > WATER_RADIUS) {
          continue;
        }
        e.chill = Math.max(e.chill, CHILL);
        if (tech("yu_mi_water") > 0) {
          e.x += Math.sign(pool.x - e.x) * Math.min(Math.abs(pool.x - e.x), DRIFT * dt);
        }
      }
      pulse -= dt;
      if (pulse <= 0) {
        pulse = PULSE;
        vfx({
          kind: "book",
          book: "rune",
          x: pool.x,
          y: pool.y - 3,
          ramp,
          size: WATER_RADIUS * 2 * FLAT,
          stretch: 1 / FLAT,
          life: PULSE,
        });
      }
      return pool.left > 0;
    },
  };
  addObject(pool);
}
