import { hex, ramp } from "../../utils/color";

export const BRASS = ramp(["#2a1410", "#6a3a1c", "#b8742c", "#f0b850", "#fff0b8"]);
export const IRON = ramp(["#0c0a12", "#302c3a", "#5c566a", "#9890a8", "#e0dcec"]);
export const STEAM = ramp(["#4a4658", "#8a8698", "#c0bccc", "#e8e6f0", "#ffffff"]);
export const SPARK = ramp(["#0a2030", "#0e5a80", "#28a8d8", "#8ae8ff", "#f4ffff"]);
export const FURNACE = ramp(["#3a0a08", "#a82a10", "#f06a1c", "#ffc050", "#fff6d0"]);
export const SAW = ramp(["#2a0a24", "#8a1c60", "#e8489a", "#ff9ad0", "#fff0f8"]);

export const LIGHTS = {
  brass: hex("#ffc070"),
  sapphire: hex("#7ab8ff"),
  scarlet: hex("#ff8a6a"),
  turquoise: hex("#7fe8dc"),
  violet: hex("#c79aff"),
  furnace: hex("#ff9a4a"),
  spark: hex("#7fe0ff"),
  ivory: hex("#ffe8c8"),
  magenta: hex("#ff7ac0"),
  lamp: hex("#ffe08a"),
  moon: hex("#a8c8ff"),
} as const;
