import { MULTI_KILL } from "../constants/combat";
import { sfx } from "../services/audio";
import type { DamageNumber } from "../types/game";
import { objectMemory, rememberPerSeat } from "./seatMemory";
import { game, hero } from "./state";

export const multiKill = { count: 0, lastAt: 0, shownUntil: 0, readyAt: 0 };
rememberPerSeat(objectMemory(multiKill));

const HERO_TOP = 56;

const isKillCount = (n: DamageNumber): boolean => n.tag === "kills";

function showCount(count: number): void {
  game.numbers = game.numbers.filter((n) => !isKillCount(n));
  game.numbers.push({
    x: hero.x,
    y: hero.y - HERO_TOP,
    vy: -24,
    value: count,
    tag: "kills",
    big: false,
    quiet: false,
    bare: false,
    foe: null,
    life: MULTI_KILL.show,
    age: 0,
    kick: 0.12,
    punch: 1,
  });
}

export function noteKill(): void {
  const m = multiKill;
  const since = game.t - m.lastAt;
  m.count = since >= 0 && since <= MULTI_KILL.window ? m.count + 1 : 1;
  m.lastAt = game.t;
  if (m.count < MULTI_KILL.from) return;
  const running = m.shownUntil > game.t && m.shownUntil - game.t <= MULTI_KILL.show;
  if (!running) {
    const resting = m.readyAt > game.clock && m.readyAt - game.clock <= MULTI_KILL.rest;
    if (resting) return;
    m.readyAt = game.clock + MULTI_KILL.rest;
    game.slow = Math.max(game.slow, MULTI_KILL.slow);
    sfx.layer("boom", MULTI_KILL.pitch, MULTI_KILL.volume);
  }
  m.shownUntil = game.t + MULTI_KILL.show;
  showCount(m.count);
}
