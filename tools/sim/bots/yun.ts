import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const REACTION = 0.17;
const RED_LEAD = 0.3;
const THREAT = 70;
const CLOSE = 30;
const KEEP = { near: 34, far: 95 } as const;
const LINE = 26;
const HAND = 18;

interface Sword {
  x: number;
  y: number;
  mode: string;
}

const memory = { guarding: false, rain: 0 };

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
  const hits = crossed(game, seen);
  const settled = out.length > 0 && out.every((s) => s.mode === "planted");
  if (settled && hits >= Math.max(2, out.length)) {
    pad.tap("heavy");
    return;
  }
  const beyond = out.filter((s) => s.mode === "planted" && Math.abs(s.x - hero.x) < Math.abs(target.foe.x - hero.x) + 10);
  if (settled && beyond.length >= 2 && target.gap < 150) {
    pad.walk(0);
    if (!target.ahead) {
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.tap("core");
    return;
  }
  if (held > 0 && out.length < cap - 1 + (target.gap < KEEP.far ? 1 : 0)) {
    if (!target.ahead) {
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.walk(target.gap < KEEP.near ? -hero.face : 0);
    pad.tap("light");
    return;
  }
  if (settled) {
    pad.tap("heavy");
    return;
  }
  pad.walk(target.gap > KEEP.far ? toward(target, hero.face) : 0);
}

export const yun: Bot = {
  name: "yun",
  think(game, pad, seen) {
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
      return;
    }
    guard(pad, false);
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 120);
    if (broken) {
      if (broken.gap > CLOSE || !broken.ahead) {
        pad.walk(toward(broken, hero.face));
        if (broken.gap > 70) {
          pad.tap("evade");
        }
        return;
      }
      pad.walk(0);
      pad.tap("heavy");
      return;
    }
    if (near.foe.duel.steel > 0 && near.gap < CLOSE + 10 && near.ahead) {
      pad.tap("heavy");
      return;
    }
    if (useMeters(game, pad, seen)) {
      return;
    }
    if (near.lift > 50 && hero.ground && near.gap < 60) {
      pad.tap("jump");
      return;
    }
    place(game, pad, seen, near, held, cap);
  },
};
