import { kindOf } from "../../game/enemies/kinds";
import type { Enemy } from "../../types/enemy";
import { type FoeRole, foeRole } from "./state";

export const roleOf = (e: Enemy): FoeRole => foeRole(e, kindOf(e.type).duel.role);

export const ownBreakBar = (e: Enemy): number | undefined => kindOf(e.type).duel.breakBar;
