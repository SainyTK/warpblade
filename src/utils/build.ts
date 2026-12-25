import { PICK_TOOLS } from "../constants/growth";
import type { Build, PickToolKey } from "../types/build";

export const freshBuild = (tools: Partial<Record<PickToolKey, number>> = {}): Build => ({
  techniques: {},
  ascension: null,
  banished: [],
  rerolls: PICK_TOOLS.rerolls + (tools.rerolls ?? 0),
  skips: PICK_TOOLS.skips + (tools.skips ?? 0),
  banishes: PICK_TOOLS.banishes + (tools.banishes ?? 0),
  chest: null,
});
