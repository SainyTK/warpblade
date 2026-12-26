import type { Achievement } from "../../types/achievement";

export const COIN_FEATS: readonly Achievement[] = [
  {
    id: "banked-15000",
    name: "Dragon Hoard",
    text: "Bank 15,000 coins from runs.",
    group: "Coins",
    goal: { kind: "count", stat: "coinsBanked", need: 15000 },
    reward: 300,
    hiddenUntil: "banked-3000",
  },
  {
    id: "shop-50",
    name: "Fully Dressed",
    text: "Buy 50 levels in the Armory.",
    group: "Coins",
    goal: { kind: "armoryLevels", need: 50 },
    reward: 250,
    hiddenUntil: "shop-10",
  },
  {
    id: "heroes-7",
    name: "Nine Blades",
    text: "Unlock 7 heroes with coins.",
    group: "Coins",
    goal: { kind: "heroesBought", need: 7 },
    reward: 400,
    hiddenUntil: "hero-bought",
  },
];
