export const SMITH_SPENT = {
  duration: 2.2,
  crackedDuration: 1.7,
  taken: 1.75,
  heave: 0.35,
  answerReach: 100,
  slump: 0.45,
  sputter: 0.15,
} as const;

export const SPENT_LOOK = {
  slumpPuffs: 8,
  puffEvery: 0.15,
  puffSize: [2, 3],
  puffRise: [20, 40],
  puffLife: [0.5, 0.8],
  hitSparks: 3,
  heaveSparks: 6,
  sputterPuffs: 4,
  sputterAlpha: 0.4,
  glow: 24,
  cool: 0.3,
  reheat: 0.22,
  standAt: 0.5,
  bob: 1.5,
  shake: [0.1, 1],
  hiss: [0.5, 7000, 2500, 0.035],
} as const;

export const WARM_LOOK = { base: 0.12, swing: 0.14, pulse: 22 } as const;

export const SPENT_FRAME = {
  hinge: 20,
  bend: 10,
  drop: 8,
  lean: 0.3,
  bob: 0.5,
  swell: 0.3,
  hotRed: 150,
  hotSpan: 70,
  hotHue: 70,
  hotHueSpan: 110,
  ember: 0.75,
} as const;
