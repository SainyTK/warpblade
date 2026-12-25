export type Tell = "gold" | "red";

/** what the duel rules keep on a foe */
export interface Duel {
  /** quick blows taken in a row, and seconds since the last */
  pressure: number;
  calm: number;
  /** seconds left of steel: it does not flinch, and strikes back */
  steel: number;
  breakLeft: number;
  breakMax: number;
  /** seconds since the break bar was last hit */
  mending: number;
  /** seconds left broken: helpless, open to an execution */
  broken: number;
  /** its attack in the making */
  tell: Tell | null;
  tellFor: number;
  /** attacks begun, which decides the colour of the next */
  attacks: number;
}
