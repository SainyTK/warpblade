import { hex, ramp } from "../../../utils/color";

export const TUBE_X = [-9, -3, 3, 9] as const;
export const TUBE_MOUTH = 25;
export const ROCKET_RAMPS = [
  ramp(["#7c1c1c", "#e0483c", "#ff9a6a", "#ffe8c8"]),
  ramp(["#6c4408", "#e8a428", "#ffd968", "#fffbd8"]),
  ramp(["#14407c", "#3c98f0", "#8cd8ff", "#f0fcff"]),
  ramp(["#5c1c6c", "#d058c8", "#ff9ce4", "#fff0fc"]),
] as const;
export const POWDER_SMOKE = hex("#8c7c84");
