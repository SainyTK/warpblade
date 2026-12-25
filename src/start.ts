import { hasWebGL2 } from "./services/webgl";
import { showCannotDraw } from "./ui/notice/cannotDraw";

if (hasWebGL2()) {
  await import("./main");
} else {
  showCannotDraw();
}
