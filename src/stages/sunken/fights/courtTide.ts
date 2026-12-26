import { heroSpot, spot } from "../../../game/bossFight/aims";
import { hero, rng } from "../../../game/state";
import type { BossScript, ScriptBeat, StrikeZone } from "../../../types/bossFight";

const PRONG = { apart: 42, half: 11, margin: 24 } as const;
const PRONGS = [-1, 0, 1] as const;
const TIDE = { reach: 230, ripple: 1.15 } as const;

function prongs(aside = 0): StrikeZone[] {
  const x = heroSpot(PRONG.margin) + aside;
  return PRONGS.map((place) => spot(x + place * PRONG.apart, PRONG.half));
}

const tide = (from: number, delay = 0): StrikeZone => ({
  from: hero.x + from * TIDE.reach,
  to: hero.x - from * TIDE.reach,
  shape: "low",
  ripple: TIDE.ripple,
  delay,
});

const trident = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.18,
  poses: ["summon", "swipe"],
  aim: () => ({ zones: prongs() }),
});

const wave = (wind: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["charge", "shoot"],
  aim: (e) => ({ zones: [tide(Math.sign(e.x - hero.x) || 1)] }),
});

const tridentAndWave = (wind: number, delay: number): ScriptBeat => ({
  wind,
  hold: 0.25,
  poses: ["summon", "swipe"],
  aim: () => ({ zones: [...prongs(), tide(rng.chance(0.5) ? 1 : -1, delay)] }),
});

export const drownedqueen: BossScript = {
  every: [7, 5.5],
  matter: "fire",
  roar: "summon",
  hit: 18,
  beats: (phase) => {
    if (phase === 1) {
      return [trident(1), wave(0.75)];
    }
    if (phase === 2) {
      return [trident(0.95), trident(0.7), wave(0.7)];
    }
    return [trident(0.9), tridentAndWave(0.8, 0.35), tridentAndWave(0.8, 0.3)];
  },
};
