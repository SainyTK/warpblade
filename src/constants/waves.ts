export const STAGE_WAVES = 30;
export const WAVE_QUOTA = { base: 3, growth: 1.11 } as const;

/** foe HP and experience multiply by these each wave after the first; damage grows by its fraction, not compounding */
export const WAVE_SCALE = { hp: 1.125, xp: 1.07, damage: 0.05 } as const;
/** HP on top of the wave's scale, by rank */
export const RANK_HP = { minion: 1, mini: 3, boss: 6 } as const;
export const AGGRESSION = { cooldown: 0.015, cooldownFloor: 0.6 } as const;

export const ELITE_COINS = 2;
