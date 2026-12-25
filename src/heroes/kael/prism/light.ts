import { formRamp, strike, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { vfx } from "../../../vfx";
import { fullSet, lodge, sharded, shatter } from "./shards";

const HAND = 20;
const BEAM = { power: 1.7, breaks: 1, again: 0.55, width: 7 } as const;
const LANCE = { reach: 200, half: 12, power: 2.8, shards: 2 } as const;
const EDGE = { reach: 96, power: 1.1 } as const;
const SIGHT = 190;

function beamAt(e: Enemy, delay: number, power: number): void {
  const [x, y] = enemyCenter(e);
  vfx({
    kind: "line",
    x: hero.x + hero.face * 8,
    y: hero.y - HAND,
    toX: x,
    toY: y,
    width: BEAM.width,
    ramp: formRamp(),
    life: 0.2,
    delay,
  });
  strikeFoe(
    e,
    { power: BEAM.power, breaks: BEAM.breaks + (tech("k_prism_focus") > 1 ? 1 : 0), push: 40 },
    {
      kind: "core",
      move: "beam",
      power,
    },
  );
}

/** the ward turns a blow into light: a beam at every foe that holds a shard, or at the foe that struck */
export function refract(struckBy: Enemy | null): void {
  const targets = sharded();
  if (struckBy && !targets.includes(struckBy)) {
    targets.push(struckBy);
  }
  targets.forEach((e, i) => {
    beamAt(e, i * 0.02, 1);
    if (tech("k_prism_focus") > 0) {
      beamAt(e, 0.1 + i * 0.02, BEAM.again);
    }
    lodge(e);
  });
  shake(0.2, 2.6);
  sfx.spell("storm");
}

/** Lightbringer: an ender also reaches every foe with a shard, wherever it stands */
export function bringLight(): void {
  for (const e of sharded()) {
    beamAt(e, 0, 0.8);
  }
}

export function lance(): void {
  const ramp = formRamp();
  const y = hero.y - HAND;
  const to = hero.x + hero.face * LANCE.reach;
  vfx({ kind: "line", x: hero.x + hero.face * 14, y, toX: to, toY: y, width: LANCE.half * 1.7, ramp, life: 0.3 });
  vfx({
    kind: "book",
    book: "beam",
    x: (hero.x + to) / 2,
    y,
    face: hero.face,
    ramp,
    size: LANCE.reach,
    stretch: 0.2,
    life: 0.3,
  });
  const hits = strike(
    [Math.min(hero.x, to), y - LANCE.half, Math.max(hero.x, to), y + LANCE.half],
    { power: LANCE.power, breaks: 1, push: 90 },
    { kind: "skill", move: "lance" },
  );
  for (const { foe } of hits) {
    lodge(foe, LANCE.shards);
  }
  shake(0.18, 2.4);
  sfx.spell("frost");
}

/** Mirror Edge: a crescent of light that runs ahead of an ender */
export function mirrorEdge(): void {
  if (tech("k_prism_edge") === 0) {
    return;
  }
  const to = hero.x + hero.face * EDGE.reach;
  vfx({
    kind: "book",
    book: "crescent",
    x: hero.x + hero.face * 50,
    y: hero.y - 18,
    face: hero.face,
    ramp: formRamp(),
    size: 56,
    life: 0.3,
    vx: hero.face * 220,
  });
  const hits = strike(
    [Math.min(hero.x, to), hero.y - 40, Math.max(hero.x, to), hero.y],
    { power: EDGE.power, push: 60, weight: "light" },
    { kind: "core", move: "edge" },
  );
  if (tech("k_prism_edge") > 1) {
    for (const { foe } of hits) {
      lodge(foe);
    }
  }
}

const inSight = (e: Enemy): boolean => e.hp > 0 && Math.abs(e.x - hero.x) < SIGHT;

export function novaGather(): void {
  const ramp = formRamp();
  vfx({ kind: "hush", life: 1.1, amount: 0.75 });
  vfx({ kind: "punch", x: hero.x, y: hero.y - 17, zoom: 0.12, life: 0.7 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 17, ramp, radius: 190, life: 0.6, bend: 0.6 });
  for (const e of game.enemies.filter(inSight)) {
    lodge(e, fullSet());
  }
  sfx.ultimate(3);
}

export function novaBreak(): void {
  const ramp = formRamp();
  vfx({ kind: "impactFrame", life: 0.08 });
  vfx({ kind: "ring", x: hero.x, y: hero.y - 17, ramp, radius: 200, life: 0.5, bend: 1 });
  vfx({ kind: "book", book: "burstHeavy", x: hero.x, y: hero.y - 20, ramp, size: 200, life: 0.34 });
  for (const e of game.enemies.filter(inSight)) {
    shatter(e, 2.6);
  }
  shake(0.4, 5);
  sfx.boom();
}
