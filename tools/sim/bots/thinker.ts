import type { Bot, Pad, Seen } from "./types.ts";
import type { Game } from "../load.ts";

const CLOSE = 30;
const THREAT = 62;
const CROWD = 4;
/** a player sees a tell and answers about this long after it shows */
const REACTION = 0.17;
const RED_LEAD = 0.3;

const toward = (s: Seen, face: number): number => (s.ahead ? face : -face);

interface Plan {
  lights: number;
  before: number;
}

const plan: Plan = { lights: 0, before: 0 };

function answerThreat(pad: Pad, seen: readonly Seen[], face: number): boolean {
  const threat = seen.find((s) => s.foe.duel.tell && s.foe.duel.tellFor > REACTION && s.gap < THREAT && s.foe.duel.broken <= 0);
  if (!threat) {
    return false;
  }
  if (threat.foe.duel.tell === "red") {
    if (threat.foe.duel.tellFor > RED_LEAD) {
      pad.walk(-toward(threat, face));
      pad.tap("evade");
    }
    return true;
  }
  if (threat.gap < CLOSE + 6 && threat.ahead) {
    pad.tap("heavy");
    return true;
  }
  if (threat.foe.duel.tellFor > RED_LEAD) {
    pad.walk(toward(threat, face));
    pad.tap("evade");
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
  if (game.combat.burstReady() && (crowd >= CROWD || near.foe.rank !== "minion")) {
    pad.tap("burst");
    return;
  }
  if (hero.energy >= 40 && (crowd >= 3 || near.foe.rank !== "minion")) {
    pad.tap("skill");
    return;
  }
  const wanted = crowd >= 3 ? 2 : near.foe.fodder ? 3 : plan.lights % 3 === 0 ? 1 : 3;
  if (hero.chain >= wanted) {
    pad.tap("heavy");
    plan.lights++;
    return;
  }
  pad.tap("light");
}

/** plays by the rules of the duel: heavies on steel and gold, evades from red, executions, varied strings */
export const thinker: Bot = {
  name: "thinker",
  think(game, pad, seen) {
    const { hero } = game.state;
    const near = seen[0];
    if (!near) {
      pad.walk(0);
      return;
    }
    const crowd = seen.filter((s) => s.gap < 55).length;
    if (answerThreat(pad, seen, hero.face)) {
      return;
    }
    const broken = seen.find((s) => s.foe.duel.broken > 0 && s.gap < 90);
    const target = broken ?? near;
    if (target.gap > CLOSE) {
      pad.walk(toward(target, hero.face));
      if (target.gap > 70 && plan.before++ % 3 === 0) {
        pad.tap("core");
      }
      return;
    }
    if (!target.ahead) {
      pad.walk(toward(target, hero.face));
    } else {
      pad.walk(0);
    }
    if (target.lift > 40 && hero.ground) {
      pad.tap("jump");
      return;
    }
    press(game, pad, target, crowd);
  },
};
