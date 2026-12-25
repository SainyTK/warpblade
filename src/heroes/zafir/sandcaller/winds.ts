import { formRamp, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { giveMomentum } from "../shared/momentum";
import { SPIN_MOVES } from "../shared/spins";
import { growStorm, raiseStorm, type Storm, stormRadius, storms } from "./storms";

const FEED = { push: 90, momentum: 8, room: 8 } as const;
const GUST = { reach: 80, push: 230, carry: 40, chest: 18 } as const;
const SIROCCO = { push: 280, ahead: 34 } as const;
const CARRY_REACH = 40;

export function feedStorms(run: MoveRun | null): void {
  if (!run || !SPIN_MOVES.has(run.id)) {
    return;
  }
  for (const s of storms()) {
    if (s.fedBy === run || Math.abs(s.x - hero.x) > stormRadius(s) + FEED.room) {
      continue;
    }
    s.fedBy = run;
    growStorm(s, hero.face * FEED.push * (tech("za_sand_feed") > 1 ? 2 : 1));
    if (tech("za_sand_feed") > 0) {
      giveMomentum(FEED.momentum);
    }
    vfx({ kind: "ring", x: s.x, y: hero.y - GUST.chest, ramp: formRamp(), radius: stormRadius(s), life: 0.2 });
  }
}

export function gust(): void {
  const reach = GUST.reach * (tech("za_sand_gust") > 0 ? 2 : 1);
  const face = hero.face;
  const ahead = (x: number): boolean => (x - hero.x) * face >= -FEED.room && (x - hero.x) * face <= reach;
  for (const s of storms().filter((storm) => ahead(storm.x))) {
    s.vx = face * GUST.push;
  }
  if (tech("za_sand_gust") > 1) {
    for (const e of game.enemies) {
      const [cx] = enemyCenter(e);
      if (e.hp > 0 && e.rank !== "boss" && ahead(cx)) {
        e.x += face * GUST.carry;
      }
    }
  }
  vfx({
    kind: "line",
    x: hero.x + face * 12,
    y: hero.y - GUST.chest,
    toX: hero.x + face * reach,
    toY: hero.y - GUST.chest + 4,
    width: 5,
    ramp: formRamp(),
    life: 0.16,
  });
  vfx({
    kind: "book",
    book: "dust",
    x: hero.x + face * 20,
    y: hero.y - 6,
    ramp: formRamp(),
    face,
    size: 30,
    life: 0.22,
  });
  sfx.swingHeavy(0.8);
}

export function sirocco(): void {
  const face = hero.face;
  const all = storms();
  const pushed = all.length ? all : [raiseStorm(hero.x + face * SIROCCO.ahead, hero.y)];
  for (const s of pushed) {
    s.vx = face * SIROCCO.push;
  }
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - GUST.chest, life: 0.25, color: formRamp()[1] });
  sfx.thunder();
}

export function carryStorms(): void {
  const near = storms()
    .filter((s) => Math.abs(s.x - hero.x) <= CARRY_REACH + stormRadius(s))
    .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  const carried: Storm[] = tech("za_sand_dune") > 1 ? near : near.slice(0, 1);
  for (const s of carried) {
    s.carried = true;
    if (tech("za_sand_dune") > 0) {
      growStorm(s, 0);
    }
  }
}

export function dropStorms(): void {
  for (const s of storms()) {
    s.carried = false;
  }
}

export function leaveThreeStorms(): void {
  for (const dx of [-50, 0, 50]) {
    raiseStorm(hero.x + dx, hero.y, false);
  }
}
