/** the steps of foe strength a stage climbs from its first second to its last */
export const STAGE_WAVES = 30;
/** the foes a step is worth, for the share of coins each of them drops: base x growth^(wave - 1), rounded */
export const WAVE_QUOTA = { base: 3, growth: 1.11 } as const;

/** foe HP and experience multiply by these each wave after the first; damage grows by its fraction, not compounding */
export const WAVE_SCALE = { hp: 1.125, xp: 1.07, damage: 0.05 } as const;
/** HP on top of the wave's scale, by rank */
export const RANK_HP = { minion: 1, mini: 3, boss: 6 } as const;
/** per wave after the first, foes wait less between attacks, down to this floor */
export const AGGRESSION = { cooldown: 0.015, cooldownFloor: 0.6 } as const;

/** an elite drops this many times its kind's coins */
export const ELITE_COINS = 2;
