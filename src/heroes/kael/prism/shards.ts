import { ascended, formRamp, giveBurst, own, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero, progress } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";

export interface ShardState {
  shards: Map<Enemy, number>;
}

const FULL = 5;
const FACETS_MORE = 2;
const SHARD_POWER = 0.95;
const SHARD_BREAK = 0.5;
const SLOW_SECONDS = 0.4;
const SPLINTER = { reach: 58, power: 0.8 } as const;
const HEART = { burst: 8, heal: 0.02 } as const;
const CRYSTAL = { frozen: 1.4, reach: 62, power: 3.4 } as const;
const ORBIT = { rx: 9, ry: 4, speed: 2.4 } as const;

const shards = (): Map<Enemy, number> => own<ShardState>().shards;

export const fullSet = (): number => FULL + (tech("k_prism_facets") > 0 ? FACETS_MORE : 0);
export const shardsOn = (e: Enemy): number => shards().get(e) ?? 0;
export const sharded = (): Enemy[] => [...shards().keys()].filter((e) => e.hp > 0);

export function lodge(e: Enemy, count = 1): void {
  if (e.hp <= 0) {
    return;
  }
  shards().set(e, Math.min(fullSet(), shardsOn(e) + count));
}

function splinter(from: Enemy, x: number, y: number): void {
  if (tech("k_prism_splinter") === 0) {
    return;
  }
  const hits = strikeAround(
    x,
    y,
    SPLINTER.reach,
    { power: SPLINTER.power, weight: "light" },
    {
      kind: "core",
      move: "splinter",
      but: new Set([from]),
    },
  );
  if (tech("k_prism_splinter") > 1) {
    for (const { foe } of hits) {
      lodge(foe);
    }
  }
}

function crystallise(e: Enemy, x: number, y: number): void {
  if (!ascended("k_living")) {
    return;
  }
  e.frozen = Math.max(e.frozen, CRYSTAL.frozen);
  strikeAround(x, y, CRYSTAL.reach, { power: CRYSTAL.power, breaks: 2, push: 120 }, { kind: "core", move: "crystal" });
  vfx({ kind: "book", book: "shards", x, y, ramp: formRamp(), size: CRYSTAL.reach * 2.2, life: 0.42 });
}

/** break every shard in a foe: a blow for each */
export function shatter(e: Enemy, power = 1): void {
  const count = shardsOn(e);
  shards().delete(e);
  if (count === 0 || e.hp <= 0) {
    return;
  }
  const [x, y] = enemyCenter(e);
  const full = count >= fullSet();
  vfx({ kind: "book", book: "shards", x, y, ramp: formRamp(), size: 30 + count * 7, life: 0.32 });
  sfx.shatter(1.3 - count * 0.05);
  strikeFoe(
    e,
    { power: SHARD_POWER * count, breaks: SHARD_BREAK * count, weight: full ? "crush" : "heavy" },
    {
      kind: "core",
      move: "shatter",
      power,
    },
  );
  splinter(e, x, y);
  if (!full) {
    return;
  }
  crystallise(e, x, y);
  if (tech("k_prism_heart") > 0) {
    giveBurst(HEART.burst);
  }
  if (tech("k_prism_heart") > 1) {
    hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * HEART.heal);
  }
}

export function shatterNear(x: number, reach: number): void {
  for (const e of sharded()) {
    if (Math.abs(e.x - x) <= reach) {
      shatter(e);
    }
  }
}

export function tickShards(): void {
  for (const [e, count] of shards()) {
    if (e.hp <= 0 || !game.enemies.includes(e)) {
      shards().delete(e);
    } else if (count > 0 && tech("k_prism_facets") > 1) {
      e.chill = Math.max(e.chill, SLOW_SECONDS);
    }
  }
}

/** the shards a foe carries, circling its middle */
export function shardViews(): SpriteView[] {
  return sharded().flatMap((e) => {
    const [x, y] = enemyCenter(e);
    const count = shardsOn(e);
    return Array.from({ length: count }, (_, i): SpriteView => {
      const turn = game.t * ORBIT.speed + (i / count) * Math.PI * 2;
      return {
        sheet: "kael/prism",
        frame: "shard",
        x: x + Math.cos(turn) * ORBIT.rx,
        y: y + Math.sin(turn) * ORBIT.ry,
        face: 1,
        angle: 20 + i * 24,
        layer: Math.sin(turn) > 0 ? "front" : "back",
      };
    });
  });
}
