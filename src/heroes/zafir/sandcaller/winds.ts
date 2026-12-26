import { ascended, formRamp, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "../shared/blows";
import { giveMomentum, momentumPower } from "../shared/momentum";
import { SPIN_MOVES } from "../shared/spins";
import { growStorm, insideStorm, raiseTornado, type Storm, storms } from "./storms";
import { STORM_HEIGHT, stormRadius } from "./stormWork";

const FEED = { push: 90, momentum: 8, room: 8 } as const;
const GUST = { reach: 80, push: 230, carry: 40, chest: 18 } as const;
const SIROCCO = { push: 280, ahead: 34 } as const;
const CARRY_REACH = 40;
const DANCE = { power: 0.9, breaks: 0.4, wider: 6, push: 20 } as const;

function danceIn(s: Storm): void {
  const radius = stormRadius(s) + DANCE.wider;
  strikeAround(
    s.x,
    s.y - STORM_HEIGHT,
    radius,
    { power: DANCE.power * momentumPower(), breaks: DANCE.breaks, push: DANCE.push, tag: PLAIN_TAG },
    { kind: "core", move: "stormDancer" },
  );
  vfx({
    kind: "arc",
    x: s.x,
    y: hero.y - GUST.chest,
    face: hero.face,
    ramp: formRamp(),
    radius,
    from: 200,
    to: -160,
    width: 16,
    squash: 0.4,
    life: 0.2,
  });
}

export function feedStorms(run: MoveRun | null, dt: number): void {
  if (!run || !SPIN_MOVES.has(run.id)) {
    return;
  }
  const dancer = tech("za_sand_dancer");
  for (const s of storms()) {
    if (s.fedBy === run && dancer > 1) {
      s.x += hero.vx * dt;
    }
    if (s.fedBy === run || Math.abs(s.x - hero.x) > stormRadius(s) + FEED.room) {
      continue;
    }
    s.fedBy = run;
    growStorm(s, dancer > 1 ? 0 : hero.face * FEED.push * (tech("za_sand_feed") > 1 ? 2 : 1));
    if (dancer > 0) {
      danceIn(s);
    }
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
  const rank = tech("za_sand_return");
  if (rank > 1 || storms().length === 0) {
    raiseTornado(hero.x + face * SIROCCO.ahead, hero.y, false);
  }
  for (const s of storms()) {
    s.vx = face * SIROCCO.push;
    s.returns = rank > 0;
  }
  vfx({ kind: "speedLines", x: hero.x, y: hero.y - GUST.chest, life: 0.25, color: formRamp()[1] });
  sfx.thunder();
}

export function carryStorms(): void {
  if (ascended("za_stormroad") && insideStorm(hero.x) && storms().length > 1) {
    return;
  }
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
    raiseTornado(hero.x + dx, hero.y, false);
  }
}
