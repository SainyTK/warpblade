import { field, ledge } from "../geometry";

export const theatreField = field(880, [
  ledge(214, 280, 112),
  ledge(322, 366, 90),
  ledge(514, 558, 90),
  ledge(600, 666, 112),
]);

export const LAMP_XS = [300, 580] as const;
