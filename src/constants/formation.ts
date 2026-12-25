export const FORMATION = {
  beat: 0.1,
  engage: 150,
  lift: 84,
  coolPace: 1.6,
  turnsByShare: [
    [0, 2],
    [0.3, 3],
  ],
  turnsByWave: { base: 2, every: 10, most: 4 },
  turnsBesideBigFoe: 2,
  turnsAtCrystalAlone: 6,
  turnSeconds: 2.2,
  turnRest: 0.6,
  readyWithin: 0.3,
  grantGap: { least: 0.45, most: 0.85 },
  heldCooldown: 0.05,
  reach: { hero: 32, crystal: 16 },
  frontRank: 2,
  rankGap: 8,
  shoulder: 1.25,
  between: { walker: 3, flyer: 18 },
  lanes: [0, -15, 9, -7],
  lanePull: 3,
  farthest: 225,
  sway: 4,
  swayPace: 1.4,
  backstep: 30,
  hover: 70,
  tempo: 0.13,
} as const;

export const SEPARATION = { least: 16, share: 1.3, widest: 84, speed: 90, wall: 8 } as const;

/** a foe takes the room of one for every `share` px of its width, up to `most` */
export const FOE_ROOM = { share: 22, most: 3 } as const;
