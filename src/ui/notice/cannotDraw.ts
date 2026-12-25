import "./cannotDraw.css";
import { el } from "../dom";

const TITLE = "Warpblade cannot draw here";
const TEXT =
  "The game needs WebGL 2. Turn on hardware acceleration in your browser's settings, or open the game in another browser.";

export function showCannotDraw(): void {
  const box = el("section", "cannot-draw");
  box.append(el("h1", "", TITLE), el("p", "", TEXT));
  document.body.replaceChildren(box);
}
