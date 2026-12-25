/** how every hero walks, jumps and falls, in art pixels and real seconds; a class scales the run through its stats */
export const WALK = {
  run: 118,
  groundAccel: 3200,
  groundBrake: 3800,
  airAccel: 1700,
  airBrake: 1200,
  riseGravity: 940,
  fallGravity: 1380,
  rise: 331,
  airRise: 292,
  release: 122,
  fall: 430,
  dropSpeed: 36,
  footing: 0.09,
  landSoundSpeed: 240,
  hardLanding: 300,
  strideLength: 46,
} as const;

export const EVADES = { most: 2, every: 1.1 } as const;

export const LINK_SECONDS = 0.32;
export const HURT_SECONDS = 0.34;
export const FALLEN_SECONDS = 2.4;
