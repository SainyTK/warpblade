import { boxFrom, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { MoveRun } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { roarAround } from "../shared/roar";
import { later, shatter, smashSlab } from "./rock";
import { hurlSlab } from "./roll";
import { crumble, raiseSlab, type Slab, slabsIn, standingSlabs } from "./slabs";

const TACKLES: ReadonlySet<string> = new Set(["tackle", "ram", "lift"]);
const ROAR = { radius: 74, long: 1.5, power: 0.8 } as const;
const RISE_AGAIN = 0.4;
const STURDY = 2;
const CLIFF = { reach: 40, beside: 34 } as const;
const SHOVE = { speed: 330, touching: 20 } as const;

const awayFromHero = (slab: Slab): number => Math.sign(slab.x - hero.x) || hero.face;

function shove(box: Box, face: number): void {
  if (tech("br_es_shove") === 0) {
    return;
  }
  for (const slab of slabsIn(box)) {
    slab.vx = face * SHOVE.speed;
  }
}

export function strikeSlabs(run: MoveRun): void {
  for (const spec of run.def.hits ?? []) {
    const kind = spec.kind ?? run.def.kind ?? run.def.button;
    const live = run.t >= spec.at && run.t <= (spec.until ?? spec.at);
    if (!live || kind === "evade") {
      continue;
    }
    const box = boxFrom(hero.x, hero.y, hero.face, spec.box);
    if (kind === "light") {
      shove(box, hero.face);
      continue;
    }
    for (const slab of slabsIn(box)) {
      if (TACKLES.has(run.id)) {
        hurlSlab(slab, hero.face);
      } else {
        smashSlab(slab, hero.face);
      }
    }
  }
}

function meetOnFloor(slab: Slab): void {
  const other = standingSlabs().find((s) => s !== slab && Math.abs(s.x - slab.x) < SHOVE.touching && s.y === slab.y);
  if (!other) {
    return;
  }
  const face = Math.sign(slab.vx);
  smashSlab(slab, face);
  smashSlab(other, face);
}

function takeBlow(slab: Slab): void {
  const from = slab.struckFrom;
  slab.struckFrom = 0;
  slab.blows++;
  if (tech("br_es_stones") > 1) {
    shatter(slab.x, slab.y, from);
  }
  if (slab.blows >= STURDY) {
    crumble(slab);
  }
}

export function tendSlabs(): void {
  for (const slab of standingSlabs()) {
    if (slab.vx !== 0 && tech("br_es_shove") > 1) {
      meetOnFloor(slab);
    }
    if (slab.struckFrom !== 0 && !slab.gone) {
      takeBlow(slab);
    }
  }
}

export function plungeSlabs(jumps: number): void {
  const met = slabsIn([hero.x - CLIFF.reach, hero.y - CLIFF.reach, hero.x + CLIFF.reach, hero.y]);
  const rank = tech("br_es_cliff");
  for (const slab of met) {
    smashSlab(slab, awayFromHero(slab), rank > 1);
  }
  if (rank > 0 && jumps > 0 && met.length === 0) {
    raiseSlab(hero.x - CLIFF.beside, hero.y);
    raiseSlab(hero.x + CLIFF.beside, hero.y);
  }
}

export function roarSlabs(): void {
  roarAround(ROAR.radius * (tech("br_roar") > 0 ? ROAR.long : 1), ROAR.power);
  for (const slab of standingSlabs()) {
    smashSlab(slab, awayFromHero(slab));
    if (tech("br_es_choir") > 1) {
      later(RISE_AGAIN, () => raiseSlab(slab.x, slab.y));
    }
  }
}
