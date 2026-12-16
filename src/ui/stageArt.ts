import { H } from "../constants/stage";
import type { ArtBox } from "../types/layout";
import { byId } from "./dom";

const stage = byId("stage");

export function artBoxInStage(el: HTMLElement): ArtBox | null {
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const on = stage.getBoundingClientRect();
  const artPx = on.height / H;
  return {
    left: (box.left - on.left) / artPx,
    top: (box.top - on.top) / artPx,
    right: (box.right - on.left) / artPx,
    bottom: (box.bottom - on.top) / artPx,
  };
}
