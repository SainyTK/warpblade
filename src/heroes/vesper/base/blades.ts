import type { Blade } from "../shared/blades";

/** the blade behind each move of the weave and the air */
export const BASE_BLADES: Readonly<Record<string, Blade>> = {
  dusk1: "dusk",
  dusk2: "dusk",
  dusk3: "dusk",
  dusk4: "dusk",
  dusk5: "dusk",
  airDusk: "dusk",
  dawn1: "dawn",
  dawn2: "dawn",
  dawn3: "dawn",
  dawn4: "dawn",
  dawn5: "dawn",
  airDawn: "dawn",
};

/** finishers after two or more changes strike with both blades */
export const BOTH_BLADES: ReadonlySet<string> = new Set(["fin2", "fin3", "fin4"]);

export const PLAIN_FINISHERS: ReadonlySet<string> = new Set(["fin0", "fin1"]);
