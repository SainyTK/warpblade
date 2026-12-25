import type { Color } from "./color";

/** how a class's sheet changes colour once it is mastered; skin always stays as it is */
export interface MasterDye {
  /** degrees every coloured cloth, blade and gem turns round the colour wheel */
  turn: number;
  /** strong golds and oranges turn too */
  gold?: true;
  /** dark browns turn too */
  leather?: true;
  /** what white cloth is dipped in */
  white?: Color;
}
