export const SCRIPT = {
  first: 0.6,
  reach: 190,
  testedNear: 60,
  hitLive: 0.16,
  column: 12,
  edge: 3,
  shortest: 10,
  standHeight: 26,
  rest: 0.9,
} as const;

export const STRIKE_HEIGHT = { low: 13, tall: 64, high: 38, highTop: 78 } as const;

export const OPENING = {
  seconds: { mini: 2.4, boss: 2.6 },
  taken: 1.5,
  fall: 260,
  flyerFloor: 20,
  sparks: 18,
  pop: 0.08,
} as const;

export const STRIKE_LOOK = {
  lastCall: 0.2,
  blink: 22,
  rise: 0.07,
  stand: 0.16,
  sink: 0.2,
  chevronGap: 18,
  band: 3,
  veil: 0.5,
  post: { low: 9, tall: 26 },
} as const;
