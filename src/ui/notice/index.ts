import { hasWebGL2 } from "../../services/webgl";
import { showCannotDraw } from "./cannotDraw";

if (!hasWebGL2()) {
  showCannotDraw();
  throw new Error("Warpblade needs WebGL 2");
}
