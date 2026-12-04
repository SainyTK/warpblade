export const TUSK = {
  pace: 38,
  stand: 22,
  chargeRange: 170,
  runUp: 110,
  wind: 0.8,
  turnWind: 0.4,
  flash: 0.25,
  paws: 3,
  speed: 230,
  reach: 220,
  overshoot: 36,
  edge: 16,
  blown: 0.5,
  skid: 0.25,
  tangle: 2.4,
  edgeTangle: 2.8,
  wrench: 0.2,
  rest: [1, 1.6],
  front: 20,
  goreReach: 24,
  goreHeight: 14,
  hookRange: 40,
  hookHeight: 34,
  hookWind: 0.45,
  hookFlash: 0.15,
  hookStrike: 0.2,
  hookLive: 0.12,
  hookReach: 48,
  hookRest: 0.5,
  hookCooldown: 1.4,
  hookAfter: 0.6,
  tangleTaken: 1.75,
  afterVolley: 1,
} as const;

export const TUSK_TRAMPLE = { share: 0.3, push: 140, lift: -170, leaves: 4 } as const;

export const TUSK_HITS = { gore: 22, hook: 16 } as const;

export const TUSK_MOVE = { gore: 0, hook: 1 } as const;

export const TUSK_REST = { blown: 0, skid: 1, tangle: 2, wrench: 3, hook: 4 } as const;

export const TUSK_LOOK = {
  rageAt: 0.35,
  emberChance: 0.06,
  glowRadius: 34,
  snare: 0.15,
  /** seconds a stagger during the skid takes to bend it from the skid into the tangle */
  skidSnare: 0.12,
  unsnare: 0.1,
  skidChips: 6,
  edgeChips: 8,
  wrenchLeaves: 6,
} as const;
