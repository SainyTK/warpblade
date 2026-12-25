import type { LegacyShopPrice } from "../types/armory";

export const LEGACY_PRICE_GROWTH = 1.6;
export const LEGACY_PRICE_ROUND = 5;

export const LEGACY_SHOP_PRICES: Readonly<Record<string, LegacyShopPrice>> = {
  vitality: { firstPrice: 20, levels: 5 },
  edge: { firstPrice: 30, levels: 5 },
  arcana: { firstPrice: 30, levels: 5 },
  wellspring: { firstPrice: 20, levels: 5 },
  precision: { firstPrice: 30, levels: 5 },
  fleet: { firstPrice: 25, levels: 4 },
  lungs: { firstPrice: 20, levels: 5 },
  rerolls: { firstPrice: 30, levels: 3 },
  skips: { firstPrice: 25, levels: 3 },
  banishes: { firstPrice: 35, levels: 3 },
  lodestone: { firstPrice: 60, levels: 1 },
  warpShock: { firstPrice: 150, levels: 1 },
  headStart: { firstPrice: 200, levels: 1 },
  lastLight: { firstPrice: 300, levels: 3 },
};

export const LEGACY_REMOVED_HERO_PRICES: Readonly<Record<string, number>> = {
  sable: 300,
  hulda: 400,
  orrin: 550,
  mirel: 750,
  wenna: 1000,
  tallis: 1350,
  jory: 1800,
  brannoc: 2450,
};

export const LEGACY_SKILL_PRICES: Readonly<Record<string, number>> = {
  "skill:k_passing": 150,
  "skill:k_familiar": 300,
  "skill:ce_needle": 150,
  "skill:ce_poise": 300,
  "skill:al_mend": 150,
  "skill:al_resolve": 300,
  "skill:ve_gale": 150,
  "skill:ve_rhythm": 300,
  "skill:sa_still": 150,
  "skill:sa_breath": 300,
  "skill:yu_crescent": 150,
  "skill:yu_breath": 300,
  "skill:br_cry": 150,
  "skill:br_ironskin": 300,
  "skill:za_slip": 150,
  "skill:za_hawk": 300,
  "skill:ca_tracer": 150,
  "skill:ca_hound": 300,
};
