import { hex, ramp } from "../../utils/color";

export const NOTE = ramp(["#0a2a34", "#14707c", "#38c0c4", "#9af4ea", "#ffffff"]);
export const STRING = ramp(["#101838", "#2c4a9a", "#6a9cf0", "#c0e0ff", "#ffffff"]);
export const POWDER = ramp(["#38100a", "#a83018", "#f07828", "#ffc860", "#fff8d8"]);
export const ROSE = ramp(["#38061a", "#98143c", "#e83a5c", "#ff90a0", "#fff0f0"]);
export const SILVER = ramp(["#201c30", "#605c80", "#a8a8c8", "#e4e8f8", "#ffffff"]);
export const PLAYING_CARD = ramp(["#1c1428", "#7a2440", "#c8c0d0", "#f4f0f4", "#ffffff"]);
export const IRON = ramp(["#08060e", "#201c2c", "#443e58", "#7c7494", "#c8c4d8"]);
export const LIMELIGHT = ramp(["#4a3010", "#a87420", "#f0c050", "#ffe8a0", "#fffbe8"]);

export const LIGHTS = {
  birch: hex("#ffe0b0"),
  ink: hex("#c0a0ff"),
  teal: hex("#6ae0d8"),
  violet: hex("#b48aff"),
  tin: hex("#a8c8ff"),
  toy: hex("#ffd860"),
  aqua: hex("#7ff0f0"),
  orange: hex("#ffa860"),
  rose: hex("#ff90c0"),
  beast: hex("#70e8d8"),
  tenor: hex("#5ff0dc"),
  string: hex("#9cc8ff"),
} as const;
