import { clampStageX } from "../../../game/adventure";
import { hero, rng } from "../../../game/state";
import type { BossScript, ScriptBeat } from "../../../types/bossFight";
import { showFoxfires } from "./foxfires";

const TAILS = 9;
const TILE = 27;
const MIDDLE = (TAILS - 1) / 2;
const EDGE = 60;

type Order = readonly number[];

const places = Array.from({ length: TAILS }, (_, i) => i);
const eastward: Order = places;
const westward: Order = [...places].reverse();
const inward: Order = places.map((i) => MIDDLE - Math.abs(i - MIDDLE));
const outward: Order = places.map((i) => Math.abs(i - MIDDLE));

const sweeping = (): Order => (rng.chance(0.5) ? eastward : westward);
const folding = (): Order => (rng.chance(0.5) ? inward : outward);

function scattered(): Order {
  const order = [...places];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const tails = (wind: number, beat: number, orderOf: () => Order, spins = false): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: spins ? ["charge", "shoot"] : ["wind", "swipe"],
  aim: (e) => {
    const order = orderOf();
    const middle = clampStageX(hero.x, EDGE);
    const falls = places.map((i) => ({ x: middle + (i - MIDDLE) * TILE, delay: order[i] * beat }));
    showFoxfires(e, falls, wind);
    return {
      zones: falls.map(({ x, delay }) => ({ from: x - TILE / 2, to: x + TILE / 2, shape: "tall", delay })),
    };
  },
});

export const ninetail: BossScript = {
  every: [7, 5.5],
  matter: "fire",
  roar: "summon",
  hit: 14,
  beats: (phase) => {
    if (phase === 1) {
      return [tails(1.2, 0.2, sweeping)];
    }
    if (phase === 2) {
      return [tails(1.1, 0.26, folding), tails(0.85, 0.17, sweeping, true)];
    }
    return [tails(1.05, 0.19, scattered), tails(0.8, 0.16, sweeping, true), tails(0.9, 0.24, folding)];
  },
};
