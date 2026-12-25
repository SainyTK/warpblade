import type { Color } from "./color";

export interface MasterDye {
  turn: number;
  gold?: true;
  leather?: true;
  white?: Color;
}
