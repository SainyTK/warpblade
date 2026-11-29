import { FIGHT_SECONDS_LIMIT } from "../constants";
import type { BigFightKind, BigFoeKind, Game, StageMods } from "../types/game";
import type { CalledFoe, DefenseTimeline, FoeFlow, SwarmBurst } from "../types/model";

const isFight = (kind: BigFoeKind): kind is BigFightKind => kind !== "elite";

function bandKillSeconds(game: Game, kind: BigFightKind, at: number, mods: StageMods): number {
  const hp = game.bigFoeHp(game.levelAtSecond(at), kind, mods);
  let dealt = 0;
  let seconds = 0;
  while (dealt < hp && seconds < FIGHT_SECONDS_LIMIT) {
    dealt += game.bandDps(game.levelAtSecond(at + seconds));
    seconds++;
  }
  return seconds;
}

function bigFoeXp(game: Game, kind: BigFoeKind, at: number): number {
  return game.bandXp(game.levelAtSecond(at), game.levelAtSecond(at + game.secondsAt(game.defense.xpShare[kind])));
}

function callFoes(game: Game, mods: StageMods): CalledFoe[] {
  const { seconds, calls } = game.defense;
  const called: CalledFoe[] = [];
  let settledAt = 0;
  for (const call of calls) {
    const due = game.secondsAt(call.at);
    const at = isFight(call.kind) ? Math.max(due, settledAt) : due;
    if (at >= seconds) {
      continue;
    }
    const fight = isFight(call.kind) ? bandKillSeconds(game, call.kind, at, mods) : 0;
    if (isFight(call.kind)) {
      settledAt = at + fight;
    }
    called.push({ kind: call.kind, due, at, end: at + fight, xp: bigFoeXp(game, call.kind, at) });
  }
  return called;
}

function swarmBurst(game: Game, mods: StageMods): SwarmBurst {
  const { swarm } = game.defense;
  const at = game.secondsAt(swarm.at);
  const foes = Math.max(0, swarm.cap - game.aliveCap(at)) * mods.crowd;
  const xp = game.bandXp(game.levelAtSecond(at), game.levelAtSecond(game.secondsAt(swarm.at + swarm.xpShare)));
  return { at, foes, elites: foes * eliteShare(game, mods, swarm.sides), xp };
}

function eliteShare(game: Game, mods: StageMods, sides: readonly string[]): number {
  const eastEvery = game.defense.sides.east?.eliteEvery ?? 0;
  const east = sides.includes("east") && eastEvery > 0 ? 1 / sides.length / eastEvery : 0;
  return 1 / mods.eliteEvery + east;
}

export function defenseTimeline(game: Game, mods: StageMods): DefenseTimeline {
  const called = callFoes(game, mods);
  const boss = called.find((call) => call.kind === "boss");
  return {
    end: Math.min(boss?.end ?? game.defense.seconds, game.defense.seconds),
    called,
    swarm: swarmBurst(game, mods),
  };
}

const fighting = (timeline: DefenseTimeline, second: number): boolean =>
  timeline.called.some((call) => call.kind !== "elite" && second >= call.at && second < call.end);

export function foeFlow(game: Game, mods: StageMods, timeline: DefenseTimeline, from: number, to: number): FoeFlow {
  let foes = 0;
  let elites = 0;
  for (let second = from; second < to; second++) {
    const pace = fighting(timeline, second) ? game.defense.bigFightPace : 1;
    const count = game.foesPerSecond(second) * mods.crowd * pace;
    const sides = second >= timeline.swarm.at ? game.defense.swarm.sides : game.frontAt(second).sides;
    foes += count;
    elites += count * eliteShare(game, mods, sides);
  }
  return { foes, elites };
}
