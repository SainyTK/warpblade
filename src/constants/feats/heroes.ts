import type { Achievement } from "../../types/achievement";

export const HERO_FEATS: readonly Achievement[] = [
  {
    id: "ascension-20",
    name: "Many Roads",
    text: "Ascend a class in 20 runs.",
    group: "Heroes",
    goal: { kind: "count", stat: "ascensions", need: 20 },
    reward: 120,
    hiddenUntil: "ascension",
  },
  {
    id: "mastered-5",
    name: "Five Masters",
    text: "Master 5 classes.",
    group: "Heroes",
    goal: { kind: "classesMastered", need: 5 },
    reward: 400,
    hiddenUntil: "class-mastered",
  },
  {
    id: "mastered-18",
    name: "Master of All",
    text: "Master 18 classes.",
    group: "Heroes",
    goal: { kind: "classesMastered", need: 18 },
    reward: 1500,
    hiddenUntil: "mastered-5",
  },
];
