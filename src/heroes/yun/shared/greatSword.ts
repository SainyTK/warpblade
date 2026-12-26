import { ascended } from "../../../combat";

const GREAT = { might: 6, size: 2.4 } as const;

const great = (): boolean => ascended("yu_great");

export const swordMight = (): number => (great() ? GREAT.might : 1);

export const swordSize = (): number => (great() ? GREAT.size : 1);
