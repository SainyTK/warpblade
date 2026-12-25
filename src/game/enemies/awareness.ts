import { heroHidden } from "../../combat";
import type { Enemy } from "../../types/enemy";
import { besiegingFoe } from "../foeTarget";

export const foeSees = (e: Enemy): boolean => e.blind <= 0 && (besiegingFoe() === e || !heroHidden());
