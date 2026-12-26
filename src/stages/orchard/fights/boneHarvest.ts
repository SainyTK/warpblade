import { heroSpot, spot } from "../../../game/bossFight/aims";
import type { BossScript, ScriptBeat, StrikeZone } from "../../../types/bossFight";
import { type BoneTree, plantTree } from "./boneTree";

const ROOTS = 15;
const CROWN = 33;
const EDGE = 16;

function joined(zones: readonly StrikeZone[]): StrikeZone[] {
  const out: StrikeZone[] = [];
  for (const zone of [...zones].sort((a, b) => a.from - b.from)) {
    const last = out[out.length - 1];
    if (last && zone.from <= last.to) {
      last.to = Math.max(last.to, zone.to);
    } else {
      out.push({ ...zone });
    }
  }
  return out;
}

const plant = (grove: BoneTree[], wind: number): ScriptBeat => ({
  wind,
  hold: 0.16,
  poses: ["charge", "volley"],
  aim: (e) => {
    const x = heroSpot(EDGE);
    grove.push(plantTree(e, x, wind));
    return { zones: [spot(x, ROOTS)] };
  },
});

const harvest = (grove: BoneTree[], wind: number): ScriptBeat => ({
  wind,
  hold: 0.4,
  poses: ["beam", "summon"],
  aim: () => {
    for (const tree of grove) {
      tree.burstsIn = wind;
    }
    return { zones: joined(grove.map((tree) => spot(tree.x, CROWN))) };
  },
});

const SEASONS = {
  1: { plants: [1, 0.68], harvest: 1.05 },
  2: { plants: [0.9, 0.6, 0.6], harvest: 1 },
  3: { plants: [0.82, 0.54, 0.54, 0.54], harvest: 0.95 },
} as const;

/** plants a tree of bone wherever the hero stands, then bursts them all at once: keep the trees together */
export const boneHarvest: BossScript = {
  every: [7, 5.5],
  matter: "rift",
  roar: "shoot",
  hit: 16,
  beats: (phase) => {
    const season = SEASONS[phase === 1 ? 1 : phase === 2 ? 2 : 3];
    const grove: BoneTree[] = [];
    return [...season.plants.map((wind) => plant(grove, wind)), harvest(grove, season.harvest)];
  },
};
