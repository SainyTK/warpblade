import { field, ledge } from "../geometry";

export const INNER_LEDGE_TOP = 96;
const OUTER_LEDGE_TOP = 114;

export const lanternField = field(880, [
  ledge(240, 300, OUTER_LEDGE_TOP),
  ledge(330, 378, INNER_LEDGE_TOP),
  ledge(502, 550, INNER_LEDGE_TOP),
  ledge(580, 640, OUTER_LEDGE_TOP),
]);
