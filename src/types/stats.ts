/** ad: attack damage, hp and energy: maxima, crit: chance 0 to 1, move: walking speed as a multiplier */
export type StatKey = "ad" | "hp" | "energy" | "crit" | "move";
export type Stats = Record<StatKey, number>;
