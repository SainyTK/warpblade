export const WALK = {
  run: 118,
  groundAccel: 3200,
  groundBrake: 1500,
  airAccel: 1700,
  airBrake: 1200,
  riseGravity: 940,
  fallGravity: 1380,
  rise: 331,
  ceiling: 36,
  airRise: 292,
  release: 122,
  fall: 430,
  dropSpeed: 36,
  footing: 0.09,
  landSoundSpeed: 240,
  hardLanding: 300,
} as const;

export const EVADES = { most: 2, every: 1.1 } as const;

export const LINK_SECONDS = 0.32;
export const HURT_SECONDS = 0.34;
export const FALLEN_SECONDS = 2.4;

export const STEP_SECONDS = {
  start: 0.05,
  skid: 0.09,
  settle: 0.1,
  turn: 0.055,
  pivot: 0.05,
  touch: 0.04,
  land: 0.08,
  rebound: 0.09,
  recoverLow: 0.11,
  recoverHigh: 0.11,
} as const;

export const STEP_SPEEDS = { moving: 15, turning: 40, sliding: 60 } as const;

export const STRIDE_FROM = { push: 0.25, contact: 0 } as const;

export const LEAP = { launch: 0.055, until: [-190, -130, -20, 60, 150, 270] } as const;

export const FLIGHT = { from: 1 / 3, share: 1 / 3, growth: 0.75 } as const;

export const BREATH = { seconds: 2.3, sink: 2, headLag: 0.16 } as const;
