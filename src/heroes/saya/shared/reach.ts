import { tech } from "../../../combat";

const LONG = 190 / 140;

/** Long Moon: a Perfect Draw reaches farther, and at its second rank both ways */
export const perfectReach = (reach: number): number => (tech("sa_reach") > 0 ? reach * LONG : reach);

export const bothWays = (): boolean => tech("sa_reach") > 1;
