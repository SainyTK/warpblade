import { Rng } from "../../../src/utils/rng.ts";
import type { Game } from "../load.ts";
import type { Bot, Pad, Seen } from "./types.ts";

const CLOSE = 30;
const THREAT = 62;
const CROWD = 4;
const FIRST_LEAD = 0.5;
const EVADE_AHEAD = 0.1;
const LEARN = 0.35;
const STRUCK_REACH = 70;
const MISREAD = 0.5;
const SKILL_ENERGY = 40;
const FAR_CORE = 70;
const BROKEN_REACH = 90;
const JUMP_LIFT = 40;

export interface Habits {
  name: string;
  /** seconds from a tell showing to the player acting on it */
  reaction: number;
  /** share of tells the player answers rightly; the rest they ignore */
  answers: number;
  /** share of broken foes the player remembers to execute */
  executes: number;
  /** share of steeled foes the player meets with a heavy */
  heavyOnSteel: number;
}

interface Mind {
  luck: Rng;
  lights: number;
  before: number;
  answered: WeakMap<object, { attack: number; right: boolean }>;
  executing: WeakMap<object, boolean>;
  steelHeavy: WeakMap<object, boolean>;
  leads: Map<string, number>;
  struckAt: number;
  misreads: WeakMap<object, { attack: number; wrong: boolean }>;
}

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
function decided(mind: Mind, foe: any, chance: number): boolean {
  const known = mind.answered.get(foe);
  if (known && known.attack === foe.duel.attacks) {
    return known.right;
  }
  const right = mind.luck.chance(chance);
  mind.answered.set(foe, { attack: foe.duel.attacks, right });
  return right;
}

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
function once(map: WeakMap<object, boolean>, foe: any, roll: () => boolean): boolean {
  const known = map.get(foe);
  if (known !== undefined) {
    return known;
  }
  const value = roll();
  map.set(foe, value);
  return value;
}

function learnFromBlows(game: Game, mind: Mind, seen: readonly Seen[]): void {
  const struck = game.state.hero.struckAt;
  if (struck === mind.struckAt) {
    return;
  }
  mind.struckAt = struck;
  const striker = seen
    .filter((s) => s.foe.duel.tell && s.gap < STRUCK_REACH)
    .reduce<Seen | undefined>((best, s) => (!best || s.foe.duel.tellFor > best.foe.duel.tellFor ? s : best), undefined);
  if (striker) {
    const known = mind.leads.get(striker.foe.type) ?? FIRST_LEAD;
    mind.leads.set(striker.foe.type, known + (striker.foe.duel.tellFor - known) * LEARN);
  }
}

function misread(mind: Mind, pad: Pad, threat: Seen): boolean {
  const known = mind.misreads.get(threat.foe);
  const wrong = known && known.attack === threat.foe.duel.attacks ? known.wrong : mind.luck.chance(MISREAD);
  mind.misreads.set(threat.foe, { attack: threat.foe.duel.attacks, wrong });
  if (!wrong) {
    return false;
  }
  pad.tap(threat.foe.duel.tell === "red" ? "heavy" : "evade");
  return true;
}

function answerThreat(habits: Habits, mind: Mind, pad: Pad, seen: readonly Seen[], face: number): boolean {
  const threat = seen.find(
    (s) =>
      s.foe.duel.tell &&
      !s.foe.fodder &&
      s.foe.duel.tellFor > habits.reaction &&
      s.gap < THREAT &&
      s.foe.duel.broken <= 0,
  );
  if (!threat) {
    return false;
  }
  if (!decided(mind, threat.foe, habits.answers)) {
    return misread(mind, pad, threat);
  }
  const evadeAt = Math.max(habits.reaction, (mind.leads.get(threat.foe.type) ?? FIRST_LEAD) - EVADE_AHEAD);
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor >= evadeAt) {
      pad.walk(-toward(threat, face));
      pad.tap("evade");
    }
    return true;
  }
  if (threat.gap < CLOSE + 6 && threat.ahead) {
    pad.tap("heavy");
    return true;
  }
  if (threat.foe.duel.tellFor >= evadeAt) {
    pad.walk(toward(threat, face));
    pad.tap("evade");
    return true;
  }
  return false;
}

function press(habits: Habits, mind: Mind, game: Game, pad: Pad, near: Seen, crowd: number): void {
  const { hero } = game.state;
  const duel = near.foe.duel;
  const steelHeavy = duel.steel > 0 && once(mind.steelHeavy, near.foe, () => mind.luck.chance(habits.heavyOnSteel));
  if (duel.steel <= 0) {
    mind.steelHeavy.delete(near.foe);
  }
  if (willExecute(mind, habits, near.foe) || steelHeavy || hero.opening > 0) {
    pad.tap("heavy");
    return;
  }
  if (game.combat.burstReady() && (crowd >= CROWD || near.foe.rank !== "minion")) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= SKILL_ENERGY && (crowd >= 3 || near.foe.rank !== "minion")) {
    pad.tap("skill");
    return;
  }
  const wanted = crowd >= 3 ? 2 : near.foe.fodder ? 3 : mind.lights % 3 === 0 ? 1 : 3;
  if (hero.chain >= wanted) {
    pad.tap("heavy");
    mind.lights++;
    return;
  }
  pad.tap("light");
}

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
function willExecute(mind: Mind, habits: Habits, foe: any): boolean {
  return foe.duel.broken > 0 && once(mind.executing, foe, () => mind.luck.chance(habits.executes));
}

function brokenTarget(mind: Mind, habits: Habits, seen: readonly Seen[]): Seen | undefined {
  return seen.find((s) => s.gap < BROKEN_REACH && willExecute(mind, habits, s.foe));
}

/** a player who knows the rules of the duel, with their own reaction time and lapses */
export function player(habits: Habits): Bot {
  const mind: Mind = {
    luck: new Rng(1),
    lights: 0,
    before: 0,
    answered: new WeakMap(),
    executing: new WeakMap(),
    steelHeavy: new WeakMap(),
    leads: new Map(),
    struckAt: 0,
    misreads: new WeakMap(),
  };
  return {
    name: habits.name,
    start(seed) {
      Object.assign(mind, {
        luck: new Rng(seed * 7919 + 17),
        lights: 0,
        before: 0,
        answered: new WeakMap(),
        executing: new WeakMap(),
        steelHeavy: new WeakMap(),
        leads: new Map(),
        struckAt: 0,
        misreads: new WeakMap(),
      });
    },
    think(game, pad, seen) {
      const { hero } = game.state;
      const near = seen[0];
      if (!near) {
        pad.walk(0);
        return;
      }
      const crowd = seen.filter((s) => s.gap < 55).length;
      learnFromBlows(game, mind, seen);
      if (answerThreat(habits, mind, pad, seen, hero.face)) {
        return;
      }
      const target = brokenTarget(mind, habits, seen) ?? near;
      if (target.gap > CLOSE) {
        pad.walk(toward(target, hero.face));
        if (target.gap > FAR_CORE && mind.before++ % 3 === 0) {
          pad.tap("core");
        }
        return;
      }
      pad.walk(target.ahead ? 0 : toward(target, hero.face));
      if (target.lift > JUMP_LIFT && hero.ground) {
        pad.tap("jump");
        return;
      }
      press(habits, mind, game, pad, target, crowd);
    },
  };
}
