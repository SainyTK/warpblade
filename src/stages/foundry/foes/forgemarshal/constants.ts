export const MARSHAL = {
  pace: 26,
  stand: 26,
  edge: 14,
  anvilRange: 120,
  wind: 0.9,
  rageWind: 0.75,
  chainWind: 0.5,
  flash: 0.2,
  strike: 0.12,
  strikeLive: 0.08,
  strikeNear: 4,
  strikeFar: 34,
  strikeHeight: 20,
  threatWiden: 8,
  answerReach: 64,
  lift: 0.6,
  relift: 0.35,
  stuck: 2.4,
  crystalStuck: 2.8,
  frenzyStuck: 2,
  wrench: 0.25,
  rest: [1, 1.6],
  stuckTaken: 1.75,
  bashRange: 36,
  bashHeight: 34,
  bashWind: 0.45,
  bashFlash: 0.15,
  bashStrike: 0.15,
  bashLive: 0.1,
  bashNear: 6,
  bashReach: 30,
  bashRest: 0.5,
  bashCooldown: 1.6,
  bashAfter: 0.6,
  afterVolley: 1,
} as const;

export const MARSHAL_CRACK = { front: 100, back: 64, segments: 7, rageSegments: 9 } as const;

export const MARSHAL_HITS = { anvil: 22, crack: 14, bash: 14 } as const;

export const MARSHAL_MOVE = { anvil: 0, bash: 1 } as const;

export const MARSHAL_REST = { lift: 0, relift: 1, stuck: 2, wrench: 3, bash: 4 } as const;

export const MARSHAL_LOOK = {
  glowRadius: 34,
  maulReach: 25,
  sink: 3,
  heave: 0.6,
  drip: 0.3,
  frenzyDrip: 0.15,
  sootAt: [0.3, 0.6],
  wrenchShards: 6,
  wrenchSparks: 6,
  impactSparks: 14,
  impactShards: 6,
  bashSparks: 4,
  poolRadius: 12,
  poolFade: 0.3,
  ventChance: 0.015,
} as const;
