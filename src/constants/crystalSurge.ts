export const SURGE = {
  /** Burst the hero gets from releasing it */
  burst: 35,
  perKill: 0.0035,
  perElite: 0.015,
  reach: 28,
  mendShare: 0.15,
  front: { reach: 230, life: 0.55 },
  minionDamage: 0.9,
  eliteDamage: 0.22,
  launch: -270,
  push: 150,
  shake: { time: 0.4, amp: 4 },
  bannerSeconds: 1.8,
} as const;

export const SURGE_LOOK = {
  shards: 6,
  orbit: { rx: 17, ry: 4.5, speed: 1.5, bob: 3 },
  key: { half: 5.5, height: 10, lift: 13, bob: 1 },
} as const;
