import type { MasterDye } from "../types/masterDye";
import { MASTER_DYES } from "./masterDyes";

const FULL_TURN = 360;
const APART = 137;

const grandOf = (dye: MasterDye): MasterDye => ({ ...dye, turn: (dye.turn + APART) % FULL_TURN });

export const GRAND_DYES: Readonly<Record<string, MasterDye>> = Object.fromEntries(
  Object.entries(MASTER_DYES).map(([form, dye]) => [form, grandOf(dye)]),
);
