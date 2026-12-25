export const BOSS_ENTRANCE = {
  roarAt: 0.35,
  hold: 1.5,
  slow: 0.35,
  shake: { time: 0.7, amp: 4.5 },
  ring: 80,
  light: 120,
  card: 2.2,
} as const;

/** a roar throws the lesser foes near the boss aside, so its body stands clear */
export const BOSS_SCATTER = { reach: 150, speed: 300, lift: -150 } as const;

export const BOSS_SHIFT = {
  untouchable: 1.2,
  slow: 0.5,
  flash: 0.16,
  ring: 120,
  shake: { time: 0.6, amp: 4 },
  push: { reach: 150, speed: 330, lift: -190 },
  addsAt: 0.6,
  addSpread: 90,
} as const;

/** a big foe's last moments, in seconds after its last blow; `done` is when the fight is over */
export const BOSS_FINALE = {
  bursts: 5,
  every: 0.15,
  spread: 18,
  flash: 0.16,
  done: { mini: 2, boss: 2.7 },
  card: 2.6,
  pieces: { mini: 15, boss: 26 },
} as const;

/** how a fallen body comes apart; throws, lift and gravity in image pixels */
export const BODY_BREAK = {
  at: 0.85,
  fall: 1.7,
  fade: 0.45,
  cool: 0.6,
  beam: 0.5,
  beamWidth: 30,
  throw: [70, 230],
  lift: [60, 210],
  spin: 0.7,
  gravity: 760,
  seam: 1.6,
  tries: 14,
} as const;

export const BOSS_ARENA = {
  shadow: 0x05030b,
  gather: 0.68,
  fight: 0.2,
  rage: 0.3,
  finale: 0.45,
  tint: 0.16,
  ease: 3,
  bars: 12,
  sealWidth: 7,
  sealInset: 5,
  glow: 110,
} as const;

export const BOSS_HASTE = { calm: 1, enraged: 1.2, calmCombo: 0.5 } as const;

export const BOSS_TELEGRAPH = { ring: 34, light: 70 } as const;

export const BOSS_PHASES = { second: 0.7, third: 0.35 } as const;

export const BOSS_FRENZY = { haste: 1.4, enraged: 2.4, enragedPower: 1.5 } as const;

export const ENRAGE_AFTER = { elite: null, mini: 90, boss: 240 } as const;

export const FIGHT_PACE = { shortest: { mini: 35, boss: 50 }, firmness: 7, least: 0.05 } as const;

export const BOSS_POISE = {
  share: 0.08,
  growth: 1.4,
  idle: 2,
  drain: 0.06,
  broken: 2.6,
  shown: 1.2,
} as const;

export const CONTROL_RESIST = { keep: 0.6, forget: 8 } as const;
