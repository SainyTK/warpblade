import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACTION = 0.17;
const RED_LEAD = 0.3;
const THREAT = 70;
const CLOSE = 30;
const KEEP = { near: 30, far: 70 } as const;
const REARM = 180;
const TURN_AFTER = 0.25;
const TURN_LEAD = 0.14;
const BEYOND = 70;
const PULL_REACH = 90;
const PULL_AGAIN = 1.5;
const RIDE = { reach: 60, crowd: 3, start: 40, keep: 12, hover: 20 } as const;
const LINE = 26;
const SHARP = 0.95;
const SIEGE = 70;
const HAND = 18;

interface Sword {
  x: number;
  y: number;
  mode: string;
  kept: number;
}

const memory = { guarding: false, rain: 0, pulledAt: 0, riding: false, struckAt: 0 };
const lands = new Map<string, number[]>();

function learn(game: Game, seen: readonly Seen[]): void {
  const { hero } = game.state;
  if (hero.struckAt === memory.struckAt) {
    return;
  }
  memory.struckAt = hero.struckAt;
  const by = seen.find((s) => s.foe.duel.tell && s.gap < THREAT);
  if (by) {
    lands.set(by.foe.type, [...(lands.get(by.foe.type) ?? []), by.foe.duel.tellFor].slice(-6));
  }
}

function turnAt(type: string): number {
  const seen = lands.get(type);
  if (!seen?.length) {
    return TURN_AFTER;
  }
  const sorted = [...seen].sort((a, b) => a - b);
  return Math.max(REACTION, sorted[Math.floor(sorted.length / 2)] - TURN_LEAD);
}

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

// biome-ignore lint/suspicious/noExplicitAny: the kit's own state, read the way the gauge shows it
const swordsOf = (game: Game): Sword[] => ((game.combat.own() as any).swords ?? []) as Sword[];

function between(game: Game, sword: Sword, seen: readonly Seen[]): number {
  const { hero } = game.state;
  const handY = hero.y - HAND;
  const lo = Math.min(hero.x, sword.x) - 4;
  const hi = Math.max(hero.x, sword.x) + 4;
  return seen.filter((s) => {
    const share = (s.foe.x - hero.x) / (sword.x - hero.x || 1);
    const lineY = handY + (sword.y - handY) * share;
    return s.foe.x >= lo && s.foe.x <= hi && Math.abs(hero.y - s.lift - lineY) < LINE;
  }).length;
}

function crossed(game: Game, seen: readonly Seen[]): number {
  const near = seen.filter((s) => s.gap < 170);
  return swordsOf(game)
    .filter((s) => s.mode === "planted" || s.mode === "flying")
    .reduce((sum, sword) => sum + between(game, sword, near), 0);
}

function guard(pad: Pad, on: boolean): void {
  if (memory.guarding !== on) {
    pad.hold("core", on);
    memory.guarding = on;
  }
}

function answerThreat(game: Game, pad: Pad, seen: readonly Seen[], held: number): boolean {
  const { hero } = game.state;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  if (threat.foe.duel.tell === "red") {
    guard(pad, false);
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return true;
  }
  if (threat.foe.rank === "minion" && held > 0) {
    pad.walk(0);
    guard(pad, true);
    return true;
  }
  guard(pad, false);
  const planted = swordsOf(game).some((s) => s.mode === "planted" && between(game, s, [threat]) > 0);
  if (planted || (threat.gap < CLOSE + 8 && threat.ahead)) {
    if (!threat.ahead && !planted) {
      pad.walk(toward(threat, hero.face));
    }
    pad.tap("heavy");
    return true;
  }
  return false;
}

function useMeters(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const crowd = seen.filter((s) => s.gap < 140).length;
  const big = seen.some((s) => s.gap < 140 && s.foe.rank !== "minion");
  if (game.combat.burstReady() && (crowd >= 5 || big)) {
    pad.tap("burst");
    return true;
  }
  const swords = swordsOf(game).filter((s) => s.mode === "planted");
  const packed = swords.some((sword) => seen.filter((s) => Math.abs(s.foe.x - sword.x) < 34).length >= 3);
  const onBig = swords.some((sword) => seen.some((s) => s.foe.rank !== "minion" && Math.abs(s.foe.x - sword.x) < 30));
  if (hero.energy >= 40 && (packed || onBig) && memory.rain++ % 2 === 0) {
    pad.tap("skill");
    return true;
  }
  return false;
}

function place(game: Game, pad: Pad, seen: readonly Seen[], target: Seen, held: number, cap: number): void {
  const { hero } = game.state;
  const out = swordsOf(game);
  const settled = out.length > 0 && out.every((s) => s.mode === "planted");
  const hits = crossed(game, seen);
  const steel = seen.some((s) => s.foe.duel.steel > 0 && s.foe.rank !== "minion" && s.gap < 150);
  const sharp = settled && out.every((s) => s.kept >= SHARP);
  if (settled && ((sharp && hits >= Math.min(3, out.length + 1)) || (steel && hits > 0))) {
    pad.tap("heavy");
    return;
  }
  if (target.gap > KEEP.far) {
    pad.walk(toward(target, hero.face));
    if (settled && hits === 0 && target.gap > REARM) {
      pad.tap("heavy");
    }
    return;
  }
  const short = out.filter((s) => s.mode === "planted" && Math.abs(s.x - hero.x) < target.gap - 6);
  if (settled && short.length * 2 >= out.length && target.ahead) {
    pad.walk(hero.face);
    pad.tap("core");
    return;
  }
  if (held > 0) {
    if (!target.ahead) {
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.walk(target.gap < KEEP.near ? -hero.face : 0);
    pad.tap("light");
    return;
  }
  pad.walk(0);
  if (sharp || (out.length >= cap && !settled)) {
    pad.tap("heavy");
    return;
  }
  if (target.gap < CLOSE && target.ahead) {
    pad.tap("light");
  }
}

function execute(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 120);
  if (!broken) {
    return false;
  }
  if (broken.gap > CLOSE || !broken.ahead) {
    pad.walk(toward(broken, hero.face));
    if (broken.gap > 70) {
      pad.tap("evade");
    }
    return true;
  }
  pad.walk(0);
  pad.tap("heavy");
  return true;
}

function ride(pad: Pad, on: boolean): void {
  if (memory.riding !== on) {
    pad.hold("jump", on);
    memory.riding = on;
  }
}

function rideOver(game: Game, pad: Pad, seen: readonly Seen[], held: number): boolean {
  const { hero } = game.state;
  if (hero.form !== "immortal") {
    return false;
  }
  const below = seen.filter((s) => s.gap < RIDE.reach).length;
  const want = below >= RIDE.crowd && hero.energy > (memory.riding ? RIDE.keep : RIDE.start);
  if (!want) {
    ride(pad, false);
    return false;
  }
  ride(pad, true);
  const near = seen[0];
  pad.walk(near && near.gap > RIDE.hover ? toward(near, hero.face) : 0);
  const out = swordsOf(game);
  if (held > 0 && !hero.ground && hero.vy >= 0) {
    pad.tap("light");
    return true;
  }
  if (out.length && out.every((s) => s.mode === "planted")) {
    pad.tap("heavy");
  }
  return true;
}

function swordThink(game: Game, pad: Pad, seen: readonly Seen[]): void {
  const { hero } = game.state;
  const near = seen[0];
  const gauge = game.combat.kit().gauge();
  const held = gauge.value as number;
  const cap = gauge.max as number;
  if (!near) {
    guard(pad, false);
    pad.walk(0);
    if (swordsOf(game).length) {
      pad.tap("heavy");
    }
    return;
  }
  if (answerThreat(game, pad, seen, held)) {
    ride(pad, false);
    return;
  }
  guard(pad, false);
  if (execute(game, pad, seen)) {
    ride(pad, false);
    return;
  }
  if (near.foe.duel.steel > 0 && near.gap < CLOSE + 10 && near.ahead) {
    pad.tap("heavy");
    return;
  }
  if (useMeters(game, pad, seen) || rideOver(game, pad, seen, held)) {
    return;
  }
  if (near.lift > 50 && hero.ground && near.gap < 60) {
    pad.tap("jump");
    return;
  }
  place(game, pad, seen, near, held, cap);
}

function redirectThreat(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const threat = seen.find((s) => s.foe.duel.tell && s.gap < THREAT && s.foe.duel.broken <= 0);
  if (!threat) {
    return false;
  }
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return true;
  }
  if (threat.gap < CLOSE + 10 && threat.ahead && threat.foe.duel.tellFor > REACTION) {
    pad.tap("heavy");
    return true;
  }
  if (threat.foe.duel.tellFor > turnAt(threat.foe.type) && hero.run?.id !== "redirect") {
    pad.walk(0);
    pad.tap("core");
  }
  return threat.foe.duel.tellFor > REACTION;
}

function lined(game: Game, target: Seen, seen: readonly Seen[]): boolean {
  const dir = Math.sign(target.foe.x - game.state.hero.x);
  return seen.some((s) => s !== target && Math.sign(s.foe.x - target.foe.x) === dir && Math.abs(s.foe.x - target.foe.x) < BEYOND);
}

function mirrorThink(game: Game, pad: Pad, seen: readonly Seen[]): void {
  const { hero } = game.state;
  const near = seen[0];
  if (!near) {
    pad.walk(0);
    return;
  }
  if (redirectThreat(game, pad, seen) || execute(game, pad, seen)) {
    return;
  }
  const crowd = seen.filter((s) => s.gap < 140).length;
  const big = seen.some((s) => s.gap < 140 && s.foe.rank !== "minion");
  if (game.combat.burstReady() && (crowd >= 5 || big)) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= 40 && crowd >= 4 && memory.rain++ % 2 === 0) {
    pad.tap("skill");
    return;
  }
  if (!near.ahead) {
    pad.walk(toward(near, hero.face));
    return;
  }
  if (near.gap > PULL_REACH) {
    pad.walk(hero.face);
    return;
  }
  const steeled = near.foe.duel.steel > 0;
  const clock = game.state.game.clock;
  if (near.gap > CLOSE + 6 && !steeled) {
    if (clock - memory.pulledAt < PULL_AGAIN) {
      pad.walk(hero.face);
      return;
    }
    pad.walk(0);
    memory.pulledAt = clock;
    pad.tap("heavy");
    return;
  }
  pad.walk(0);
  const wanted = lined(game, near, seen) ? 3 : 2;
  if (steeled || hero.chain >= wanted) {
    pad.tap("heavy");
    return;
  }
  pad.tap("light");
}

function guardCrystal(game: Game, seen: readonly Seen[]): readonly Seen[] {
  const crystal = game.adventure.crystalView?.();
  if (!crystal) {
    return seen;
  }
  const siege = seen.filter((s) => Math.abs(s.foe.x - crystal.x) < SIEGE);
  if (!siege.length) {
    return seen;
  }
  const hx = game.state.hero.x;
  siege.sort((a, b) => Math.abs(a.foe.x - hx) - Math.abs(b.foe.x - hx));
  return [...siege, ...seen.filter((s) => !siege.includes(s))];
}

export const yun: Bot = {
  name: "yun",
  think(game, pad, all) {
    const seen = guardCrystal(game, all);
    learn(game, seen);
    if (game.state.hero.form === "mirror") {
      mirrorThink(game, pad, seen);
      return;
    }
    swordThink(game, pad, seen);
  },
};
