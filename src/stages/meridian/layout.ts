import { field, ledge } from "../geometry";

export const meridianField = field(880, [
  ledge(238, 302, 114),
  ledge(340, 388, 94),
  ledge(492, 540, 94),
  ledge(578, 642, 114),
]);

export const CLOCK_XS = [321, 559] as const;
