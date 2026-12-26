export type DefenseSide = "west" | "east" | "sky" | "below";

export interface CrystalWatch {
  share: number;
  low: boolean;
  struck: boolean;
  secondsLeft: number;
  charge: number;
  ready: boolean;
  gates: number;
  goal: string | null;
}
