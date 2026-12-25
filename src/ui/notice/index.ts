import { hasWebGL2 } from "../../services/webgl";
import { showCannotDraw } from "./cannotDraw";

/** imported before anything that draws: without WebGL 2 the player reads why, and the rest of the game never loads */
if (!hasWebGL2()) {
  showCannotDraw();
  throw new Error("Warpblade needs WebGL 2");
}
