import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const CLOSE = 30;
const THREAT = 62;
const REACTION = 0.17;
const RED_LEAD = 0.28;
const CROWD = 3;
const BURST_CROWD = 4;
const SKILL_COST = 40;
const FLYER = 40;
const SHADOW_FAR = 70;
const NEAR = 55;
const STEPS = 5;

interface Twin {
  balance?: number;
  shadow?: { x: number } | null;
  veil?: number;
  hidden?: number;
  halo?: number;
  eclipse?: number;
}

const GOLD_ANSWER: Record<string, string> = { eclipse: "evade", nightshade: "core" };

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

const memory = { last: "light", placed: 0 };

function twin(game: Game): Twin {
  return game.combat.own() as Twin;
}

function answerThreat(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  if (threat.foe.duel.tell === "gold" && threat.gap < CLOSE + 4 && threat.ahead) {
    const answer = GOLD_ANSWER[hero.form] ?? "heavy";
    pad.tap(answer === "core" && (twin(game).veil ?? 0) < 1 ? "evade" : answer);
    return true;
  }
  if (threat.foe.duel.tellFor > RED_LEAD) {
    pad.walk(toward(threat, hero.face));
    pad.tap("evade");
    return true;
  }
  return threat.foe.duel.tell === "red";
}

function nextBlade(game: Game): string {
  const balance = twin(game).balance ?? 0;
  if (balance <= -2) {
    return "heavy";
  }
  if (balance >= 2) {
    return "light";
  }
  return memory.last === "light" ? "heavy" : "light";
}

function weave(game: Game, pad: Pad): void {
  const { hero } = game.state;
  const button = hero.chain >= STEPS ? "heavy" : nextBlade(game);
  memory.last = button;
  pad.tap(button);
}

function useShadow(game: Game, pad: Pad, seen: readonly Seen[], crowd: number): boolean {
  const { hero, game: world } = game.state;
  const shadow = twin(game).shadow;
  if (!shadow) {
    if (crowd >= CROWD && world.t - memory.placed > 2) {
      memory.placed = world.t;
      pad.tap("core");
      return true;
    }
    return false;
  }
  const far = Math.abs(shadow.x - hero.x);
  const between = seen.filter((s) => (s.foe.x - hero.x) * (shadow.x - s.foe.x) > 0 && s.lift < 30).length;
  if (far > SHADOW_FAR && between >= 2) {
    pad.tap("core");
    return true;
  }
  return false;
}

function twinBlade(game: Game, pad: Pad, near: Seen, seen: readonly Seen[], crowd: number): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    pad.tap("heavy");
    memory.last = "heavy";
    return;
  }
  if (game.combat.burstReady() && (crowd >= BURST_CROWD || near.foe.rank !== "minion")) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= SKILL_COST && (crowd >= CROWD || near.lift > FLYER || near.foe.rank !== "minion")) {
    pad.tap("skill");
    return;
  }
  if (hero.form !== "nightshade" && useShadow(game, pad, seen, crowd)) {
    return;
  }
  weave(game, pad);
}

function spendMeters(game: Game, pad: Pad, near: Seen, crowd: number): boolean {
  const big = near.foe.rank !== "minion";
  if (near.gap < NEAR && game.combat.burstReady() && (crowd >= BURST_CROWD || big)) {
    pad.tap("burst");
    return true;
  }
  if (near.gap < NEAR && game.state.hero.energy >= SKILL_COST && (crowd >= CROWD || big)) {
    pad.tap("skill");
    return true;
  }
  return false;
}

function nightshade(game: Game, pad: Pad, near: Seen, crowd: number): boolean {
  const { hero } = game.state;
  const state = twin(game);
  if (spendMeters(game, pad, near, crowd)) {
    return true;
  }
  if ((state.hidden ?? 0) > 0) {
    if (near.ahead && near.gap <= CLOSE + 4) {
      pad.walk(0);
      pad.tap("light");
      return true;
    }
    pad.walk(toward(near, hero.face));
    return true;
  }
  if ((state.veil ?? 0) >= 1 && (near.foe.rank !== "minion" || crowd >= CROWD || near.foe.duel.steel > 0)) {
    pad.tap("core");
    return true;
  }
  const guarded = near.foe.duel.steel > 0 || near.lift > FLYER;
  if (near.gap > CLOSE && near.gap < 150 && near.ahead && guarded) {
    pad.walk(0);
    pad.tap("heavy");
    return true;
  }
  if (near.gap <= CLOSE && near.ahead && near.foe.duel.broken <= 0) {
    pad.walk(0);
    pad.tap(hero.chain >= 3 ? "heavy" : "light");
    return true;
  }
  return false;
}

export const vesper: Bot = {
  name: "vesper",
  think(game, pad, seen) {
    const { hero } = game.state;
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      return;
    }
    const crowd = seen.filter((s) => s.gap < NEAR).length;
    if (answerThreat(game, pad, seen)) {
      return;
    }
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (hero.form === "nightshade" && !broken && nightshade(game, pad, target, crowd)) {
      return;
    }
    if (target.gap > CLOSE) {
      pad.walk(toward(target, hero.face));
      return;
    }
    pad.walk(target.ahead ? 0 : toward(target, hero.face));
    if (target.lift > FLYER && hero.ground) {
      pad.tap("jump");
      return;
    }
    twinBlade(game, pad, target, seen, crowd);
  },
};
