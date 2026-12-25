import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const CLOSE = 30;
const THREAT = 62;
const CROWD = 3;
const REACTION = 0.17;
const RED_LEAD = 0.3;
const ENERGY = 40;
const WHIRL_FROM = Number(process.env.WF ?? 60);
const FLING_FROM = Number(process.env.FF ?? 55);
const LET_GO_AT = 24;
const FLING_THINKS = 3;
const SWARM = 90;
const TRAVEL = 70;
const SWEEP = 80;
const SWEEP_REACH = 60;

interface Plan {
  before: number;
  holding: "none" | "whirl" | "fling";
  thinks: number;
}

const plan: Plan = { before: 0, holding: "none", thinks: 0 };

// biome-ignore lint/suspicious/noExplicitAny: the kit's own state, read the way the gauge shows it
const own = (game: Game): any => game.combat.own();

const momentum = (game: Game): number => own(game).momentum ?? 0;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

const standing = (game: Game, tag: string): number => game.combat.objectsTagged(tag).length;

const big = (s: Seen): boolean => s.foe.rank !== "minion";

function letGo(pad: Pad): void {
  if (plan.holding !== "none") {
    pad.hold("heavy", false);
  }
  plan.holding = "none";
  plan.thinks = 0;
}

function hold(pad: Pad, kind: Plan["holding"]): void {
  pad.hold("heavy", true);
  plan.holding = kind;
  plan.thinks = 0;
}

function keepHolding(game: Game, pad: Pad, swarm: number): boolean {
  if (plan.holding === "none") {
    return false;
  }
  plan.thinks++;
  const run = game.state.hero.run;
  const done =
    plan.holding === "fling" ? plan.thinks >= FLING_THINKS : momentum(game) < LET_GO_AT || swarm < 1 || !run;
  if (done) {
    letGo(pad);
  }
  return true;
}

function answerThreat(game: Game, pad: Pad, seen: readonly Seen[]): boolean {
  const { hero } = game.state;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  letGo(pad);
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return true;
  }
  if (threat.gap < CLOSE + 6 && threat.ahead) {
    pad.tap("heavy");
    return true;
  }
  if (threat.foe.duel.tellFor > RED_LEAD) {
    pad.walk(toward(threat, hero.face));
    pad.tap(standing(game, "zafir-mirage") === 0 ? "core" : "evade");
    return true;
  }
  return false;
}

function spend(game: Game, pad: Pad, near: Seen, crowd: number): boolean {
  if (!game.state.hero.ground) {
    return false;
  }
  if (momentum(game) >= WHIRL_FROM && crowd >= Number(process.env.WC ?? 3)) {
    hold(pad, "whirl");
    return true;
  }
  if (momentum(game) >= FLING_FROM && big(near) && near.ahead) {
    hold(pad, "fling");
    return true;
  }
  return false;
}

function press(game: Game, pad: Pad, near: Seen, crowd: number): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    pad.tap("heavy");
    return;
  }
  if (game.combat.burstReady() && (crowd >= 4 || big(near))) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= ENERGY && (crowd >= CROWD || big(near)) && standing(game, "zafir-moon") === 0) {
    pad.tap("skill");
    return;
  }
  if (spend(game, pad, near, crowd)) {
    return;
  }
  sweep(game, pad, near);
}

function sweep(game: Game, pad: Pad, near: Seen): void {
  const { hero } = game.state;
  const state = own(game);
  const travelled = Math.abs(hero.x - (state.turnX ?? hero.x));
  const last = state.lastDir || hero.face;
  const toTarget = toward(near, hero.face);
  const dir = state.sameDir >= 2 ? -last : travelled < SWEEP && near.gap < SWEEP_REACH ? last : toTarget;
  pad.walk(dir);
  pad.tap("light");
}

export const zafir: Bot = {
  name: "zafir",
  think(game, pad, seen) {
    const { hero } = game.state;
    const near = seen[0];
    if (!near) {
      letGo(pad);
      pad.walk(0);
      return;
    }
    const crowd = seen.filter((s) => s.gap < 55).length;
    const swarm = seen.filter((s) => s.gap < SWARM).length;
    if (answerThreat(game, pad, seen)) {
      return;
    }
    if (keepHolding(game, pad, swarm)) {
      pad.walk(toward(near, hero.face));
      return;
    }
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (target.gap > CLOSE) {
      pad.walk(toward(target, hero.face));
      if (target.gap > TRAVEL && plan.before++ % 3 === 0 && standing(game, "zafir-mirage") === 0) {
        pad.tap("core");
      }
      return;
    }
    pad.walk(target.ahead ? 0 : toward(target, hero.face));
    if (target.lift > 40 && hero.ground) {
      pad.tap("jump");
      return;
    }
    press(game, pad, target, crowd);
  },
};
