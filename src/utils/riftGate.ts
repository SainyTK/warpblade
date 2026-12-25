import { RIFT_GATE } from "../constants/riftGate";
import type { Enemy } from "../types/enemy";

export const isRiftGate = (e: Pick<Enemy, "type">): boolean => e.type === RIFT_GATE.type;
