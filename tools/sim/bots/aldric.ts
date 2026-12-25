import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const CLOSE = 30;
const NEAR = 55;
const THREAT = 70;
const REACTION = 0.17;
const FIRST_GUESS = 0.5;
const EARLY = 0.1;
const RED_LEAD = 0.3;
const MARK = 50;
const JUDGE_THINKS = 5;
const QUAKE_THINKS = 2;
const EDGE_ROOM = 90;
const FLYER_LIFT = 30;
const SAFE_HP = 0.5;

interface Plan {
  holdHeavy: number;
  lights: number;
  struckAt: number;
  store: number;
  watched: { type: string; tell: number } | null;
}

const plan: Plan = { holdHeavy: 0, lights: 0, struckAt: 0, store: 0, watched: null };

/** how far into its tell each kind of foe strikes, learned the way a player learns it: by being struck */
const strikesAt = new Map<string, number>();

const guardFrom = (s: Seen): number => (strikesAt.get(s.foe.type) ?? FIRST_GUESS) - EARLY;

function learn(game: Game, threat: Seen | undefined): void {
  const { hero } = game.state;
  const kit = game.combat.own();
  const store = kit.oath ?? kit.wrath ?? 0;
  const struck = hero.struckAt !== plan.struckAt || store > plan.store + 1;
  if (struck && plan.watched) {
    strikesAt.set(plan.watched.type, plan.watched.tell);
  }
  plan.struckAt = hero.struckAt;
  plan.store = store;
  plan.watched = threat ? { type: threat.foe.type, tell: threat.foe.duel.tellFor } : null;
}

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

const heavyFoe = (s: Seen): boolean => s.foe.rank !== "minion" || s.foe.elite || s.foe.type === "riftgate";

function holdHeavy(pad: Pad, thinks: number): void {
  pad.hold("heavy", true);
  plan.holdHeavy = thinks;
}

/** keep a held K for a few thinks, then let it go */
function heavyHeld(pad: Pad): boolean {
  if (plan.holdHeavy <= 0) {
    return false;
  }
  plan.holdHeavy--;
  if (plan.holdHeavy === 0) {
    pad.hold("heavy", false);
  }
  return true;
}

function chooseString(game: Game, pad: Pad, target: Seen, crowd: number, longest: number): void {
  const { hero } = game.state;
  const duel = target.foe.duel;
  if (duel.broken > 0 || duel.steel > 0 || hero.opening > 0) {
    pad.tap("heavy");
    return;
  }
  const wanted = crowd >= 3 ? 2 : target.foe.fodder ? longest : plan.lights % 3 === 0 ? 1 : longest;
  if (hero.chain >= wanted) {
    pad.tap("heavy");
    plan.lights++;
    return;
  }
  pad.tap("light");
}

/** a foe right ahead with an edge or a heavy foe behind it: charge it in */
function slamWorth(game: Game, seen: readonly Seen[], target: Seen): boolean {
  const { hero } = game.state;
  if (!target.ahead || target.gap > 40 || heavyFoe(target)) {
    return false;
  }
  const { left, right } = game.adventure.stageBounds();
  const room = hero.face > 0 ? right - target.foe.x : target.foe.x - left;
  const anvil = seen.some((s) => s.ahead && heavyFoe(s) && s.gap > target.gap && s.gap < target.gap + 50);
  return room < EDGE_ROOM || anvil;
}

function shieldKnight(game: Game, pad: Pad, seen: readonly Seen[]): void {
  const { hero } = game.state;
  const form = hero.form;
  const kit = game.combat.own();
  const near = seen[0];
  const crowd = seen.filter((s) => s.gap < NEAR).length;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  if (threat?.foe.duel.tell === "red" && !(form === "lightwarden" && threat.ahead && hero.run?.id === "guard")) {
    pad.hold("core", false);
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return;
  }
  learn(game, threat);
  if (threat && threat.ahead && threat.foe.duel.tellFor > guardFrom(threat)) {
    pad.walk(0);
    pad.hold("core", true);
    return;
  }
  pad.hold("core", false);
  if (threat && !threat.ahead) {
    pad.walk(toward(threat, hero.face));
    return;
  }
  const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
  const target = broken ?? near;
  if (target.gap > CLOSE) {
    pad.walk(toward(target, hero.face));
    return;
  }
  pad.walk(target.ahead ? 0 : toward(target, hero.face));
  if (game.combat.burstReady() && crowd >= 3) {
    pad.tap("burst");
    return;
  }
  const big = seen.some((s) => s.gap < NEAR && heavyFoe(s));
  if (kit.oath >= MARK && (crowd >= 2 || big) && hero.ground && !broken) {
    holdHeavy(pad, JUDGE_THINKS);
    return;
  }
  const flyer = seen.some((s) => s.gap < 120 && s.lift > FLYER_LIFT);
  if (hero.energy >= 40 && form === "base" && (flyer || crowd >= 3 || big)) {
    pad.tap("skill");
    return;
  }
  const ahead = seen.filter((s) => s.ahead && s.gap < 90).length;
  if (hero.energy >= 40 && form === "lightwarden" && ahead >= 3) {
    pad.tap("skill");
    return;
  }
  if (slamWorth(game, seen, target) && hero.evades > 0) {
    pad.tap("evade");
    return;
  }
  if (target.lift > 40 && hero.ground) {
    pad.tap("jump");
    return;
  }
  chooseString(game, pad, target, crowd, 3);
}

function oathbreaker(game: Game, pad: Pad, seen: readonly Seen[]): void {
  const { hero, progress } = game.state;
  const kit = game.combat.own();
  const near = seen[0];
  const crowd = seen.filter((s) => s.gap < NEAR).length;
  const threat = seen.find(
    (s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0,
  );
  const sturdy = hero.hp > progress.stats.hp * SAFE_HP;
  if (threat?.foe.duel.tell === "red" && !sturdy) {
    pad.hold("core", false);
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, hero.face));
      pad.tap("evade");
    }
    return;
  }
  learn(game, threat);
  if (threat && threat.foe.duel.tellFor > guardFrom(threat)) {
    pad.hold("core", true);
    pad.walk(toward(near, hero.face));
    return;
  }
  pad.hold("core", false);
  const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
  const target = broken ?? near;
  const flyer = seen.some((s) => s.gap < 140 && s.lift > FLYER_LIFT);
  const reach = seen.filter((s) => s.gap < 140).length;
  if (hero.energy >= 40 && (flyer || (reach >= 3 && crowd < 2))) {
    pad.tap("skill");
    return;
  }
  if (target.gap > CLOSE) {
    pad.walk(toward(target, hero.face));
    return;
  }
  pad.walk(target.ahead ? 0 : toward(target, hero.face));
  if (game.combat.burstReady() && crowd >= 3) {
    pad.tap("burst");
    return;
  }
  const big = seen.some((s) => s.gap < NEAR && heavyFoe(s));
  if (kit.wrath >= MARK && (crowd >= 2 || big) && hero.ground && !broken) {
    holdHeavy(pad, QUAKE_THINKS);
    return;
  }
  if (target.lift > 40 && hero.ground) {
    pad.tap("jump");
    return;
  }
  chooseString(game, pad, target, crowd, kit.wrath >= MARK ? 4 : 3);
}

/** plays Aldric with the Core on purpose: guards gold blows to store Oath or Wrath and spends it on the crowd */
export const aldric: Bot = {
  name: "aldric",
  think(game, pad, seen) {
    if (heavyHeld(pad)) {
      return;
    }
    if (!seen[0]) {
      pad.walk(0);
      pad.hold("core", false);
      return;
    }
    if (game.state.hero.form === "oathbreaker") {
      oathbreaker(game, pad, seen);
      return;
    }
    shieldKnight(game, pad, seen);
  },
};
