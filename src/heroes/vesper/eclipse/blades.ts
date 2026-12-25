import type { Blade } from "../shared/blades";

export const FLOW_BLADES: Readonly<Record<string, Blade>> = {
  edDusk1: "dusk",
  edDusk2: "dusk",
  edDuskTurn: "dusk",
  airDusk: "dusk",
  edDawn1: "dawn",
  edDawn2: "dawn",
  edDawnTurn: "dawn",
  airDawn: "dawn",
};

export const TURNS: ReadonlySet<string> = new Set(["edDuskTurn", "edDawnTurn"]);

export const TWINS: ReadonlySet<string> = new Set(["twinDusk", "twinDawn", "twinAir", "corona"]);
