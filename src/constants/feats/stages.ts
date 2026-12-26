import type { Achievement, Goal } from "../../types/achievement";
import { FAR_STAGE_ORDER, STAGE_ORDER } from "../stageGraph";

const cleared = (need: number, hyper = false): Goal => ({
  kind: "goalsMet",
  of: STAGE_ORDER.map((stage): Goal => ({ kind: "stageClears", stage, hyper, need: 1 })),
  need,
});

const farCleared = (need: number): Goal => ({
  kind: "goalsMet",
  of: FAR_STAGE_ORDER.map((stage): Goal => ({ kind: "stageClears", stage, need: 1 })),
  need,
});

export const STAGE_FEATS: readonly Achievement[] = [
  {
    id: "lands-5",
    name: "Pathfinder",
    text: "Clear 5 different stages.",
    group: "Stages",
    goal: cleared(5),
    reward: 60,
  },
  {
    id: "lands-10",
    name: "Ten Lands",
    text: "Clear 10 different stages.",
    group: "Stages",
    goal: cleared(10),
    reward: 200,
  },
  {
    id: "far-side",
    name: "One Step Beyond",
    text: "Clear a stage on the far side.",
    group: "Stages",
    goal: farCleared(1),
    reward: 100,
  },
  {
    id: "lands-20",
    name: "Twenty Lands",
    text: "Clear all 20 stages.",
    group: "Stages",
    goal: cleared(20),
    reward: 600,
    hiddenUntil: "far-side",
  },
  {
    id: "first-rift",
    name: "Where It Began",
    text: "Clear The First Rift.",
    group: "Stages",
    goal: { kind: "stageClears", stage: "firstrift", need: 1 },
    reward: 400,
    hiddenUntil: "far-side",
  },
  {
    id: "hyper-1",
    name: "Hot Blood",
    text: "Clear a Hyper stage.",
    group: "Stages",
    goal: cleared(1, true),
    reward: 60,
  },
  {
    id: "hyper-5",
    name: "Five Fires",
    text: "Clear 5 different Hyper stages.",
    group: "Stages",
    goal: cleared(5, true),
    reward: 150,
  },
  {
    id: "hyper-20",
    name: "All Burning",
    text: "Clear all 20 Hyper stages.",
    group: "Stages",
    goal: cleared(20, true),
    reward: 900,
    hiddenUntil: "hyper-5",
  },
  {
    id: "vow-1",
    name: "Sworn",
    text: "Clear a stage under a Vow.",
    group: "Stages",
    goal: { kind: "count", stat: "vowClears", need: 1 },
    reward: 40,
  },
  {
    id: "vow-3",
    name: "Thrice Bound",
    text: "Clear a stage under 3 Vows.",
    group: "Stages",
    goal: { kind: "best", stat: "vows", need: 3 },
    reward: 120,
  },
  {
    id: "vow-5",
    name: "Five Chains",
    text: "Clear a stage under 5 Vows.",
    group: "Stages",
    goal: { kind: "best", stat: "vows", need: 5 },
    reward: 400,
    hiddenUntil: "vow-3",
  },
  {
    id: "vow-20",
    name: "Word Kept",
    text: "Clear 20 stages under Vows.",
    group: "Stages",
    goal: { kind: "count", stat: "vowClears", need: 20 },
    reward: 200,
  },
];
