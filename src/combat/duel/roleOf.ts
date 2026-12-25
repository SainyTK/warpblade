import { ENEMIES } from "../../constants/enemies";
import type { Enemy } from "../../types/enemy";
import { type FoeRole, foeRole } from "./state";

export const roleOf = (e: Enemy): FoeRole => foeRole(e, ENEMIES[e.type].weight);
