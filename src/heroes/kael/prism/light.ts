import { addObject, formRamp, strike, strikeFoe, tech } from "../../../combat";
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
const RETURNS = { after: 0.34, power: 1.6, shards: 1 } as const;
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

export function bringLight(): void {
  for (const e of sharded()) {
    beamAt(e, 0, 0.8);
  }
}

function lightLine(from: number, to: number, y: number, power: number, shards: number): Enemy[] {
  const ramp = formRamp();
  const face = Math.sign(to - from);
  vfx({ kind: "line", x: from, y, toX: to, toY: y, width: LANCE.half * 1.7, ramp, life: 0.3 });
  vfx({ kind: "book", book: "beam", x: (from + to) / 2, y, face, ramp, size: LANCE.reach, stretch: 0.2, life: 0.3 });
  const hits = strike(
    [Math.min(from, to), y - LANCE.half, Math.max(from, to), y + LANCE.half],
    { power, breaks: 1, push: 90 },
    { kind: "skill", move: "lance", fromX: from },
  );
  for (const { foe } of hits) {
    lodge(foe, shards);
  }
  return hits.map((hit) => hit.foe);
}

function lanceReturns(from: number, to: number, y: number): void {
  let left: number = RETURNS.after;
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      const foes = lightLine(from, to, y, RETURNS.power, RETURNS.shards);
      if (tech("k_prism_return") > 1) {
        for (const foe of foes) {
          shatter(foe);
        }
      }
      sfx.spell("frost");
      return false;
    },
  });
}

export function lance(): void {
  const y = hero.y - HAND;
  const to = hero.x + hero.face * LANCE.reach;
  lightLine(hero.x, to, y, LANCE.power, LANCE.shards);
  if (tech("k_prism_return") > 0) {
    lanceReturns(to, hero.x, y);
  }
  shake(0.18, 2.4);
  sfx.spell("frost");
}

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
