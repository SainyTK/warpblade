import { ascended } from "../../../combat";

export const FULL_WOUNDS = 5;
const SINGLE_WOUNDS = 12;

export const singleBloom = (): boolean => ascended("sa_asc_single");

export const petalCap = (): number => (singleBloom() ? SINGLE_WOUNDS : FULL_WOUNDS);
