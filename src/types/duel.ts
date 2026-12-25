export type Tell = "gold" | "red";

export interface Duel {
  pressure: number;
  calm: number;
  steel: number;
  breakLeft: number;
  breakMax: number;
  mending: number;
  broken: number;
  tell: Tell | null;
  tellFor: number;
  attacks: number;
}
