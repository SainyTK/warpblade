import { H, W } from "../constants/stage";
import { paintBackdrop } from "../scene/backdrop";
import { setHudReach } from "../scene/hudReach";
import { onSceneChange } from "../scene/scenery";
import type { HudPlace, Insets, StageLayout } from "../types/layout";
import { hudPlace, outsideHudRoom } from "../utils/hudPlace";
import { stageLayout } from "../utils/stageLayout";
import { touchHeight } from "../utils/touchReach";
import { sizeDangerGlow } from "./dangerGlow";
import { byId } from "./dom";
import { measureCrystalWatch } from "./hud";

const stage = byId("stage");
const backdrop = byId<HTMLCanvasElement>("backdrop");
/** an empty box padded by the safe area insets, measured to read them in pixels */
const safeProbe = byId("safeArea");
const hud = stage.querySelector<HTMLElement>(".hud");

function safeInsets(): Insets {
  const s = getComputedStyle(safeProbe);
  return {
    top: Number.parseFloat(s.paddingTop) || 0,
    right: Number.parseFloat(s.paddingRight) || 0,
    bottom: Number.parseFloat(s.paddingBottom) || 0,
    left: Number.parseFloat(s.paddingLeft) || 0,
  };
}

const px = (devicePx: number, dpr: number): string => `${devicePx / dpr}px`;

function reachInStage(): number {
  if (!hud || document.body.dataset.hud !== "inside") return 0;
  const top = stage.getBoundingClientRect().top;
  const artPx = stage.getBoundingClientRect().height / H;
  return (hud.getBoundingClientRect().bottom - top) / artPx;
}

/**
 * The HUD's height laid out in one place above the stage, where it is wider than inside and its tabs may wrap
 * differently. The HUD keeps room for a full build strip and every tab the hero can learn, so this is its largest
 * height in the run and a pick never moves it.
 */
function heightAt(place: HudPlace): number {
  if (!hud) return Number.POSITIVE_INFINITY;
  document.body.dataset.hud = place;
  return hud.getBoundingClientRect().height;
}

function placeStage(layout: StageLayout, dpr: number): void {
  const { scale, cols, rows } = layout;
  Object.assign(stage.style, {
    left: px(layout.stageX, dpr),
    top: px(layout.stageY, dpr),
    width: px(scale * W, dpr),
    height: px(scale * H, dpr),
  });
  Object.assign(backdrop.style, {
    left: px(layout.backdropX, dpr),
    top: px(layout.backdropY, dpr),
    width: px(scale * cols, dpr),
    height: px(scale * rows, dpr),
  });
  document.documentElement.style.setProperty("--art", px(scale, dpr));
  sizeDangerGlow(
    cols,
    rows,
    (layout.backdropX - layout.stageX) / dpr,
    (layout.backdropY - layout.stageY) / dpr,
    scale / dpr,
  );
  document.documentElement.style.setProperty("--stage-top", px(layout.stageY, dpr));
}

/**
 * Fill the screen: the stage at the largest whole-number scale that fits, so every art pixel is the same square,
 * and the night scene continued around it on the same pixel grid out to every edge.
 */
export function fitStage(): void {
  const ctx = backdrop.getContext("2d");
  let painted = "";
  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    const safe = safeInsets();
    const view = { w: window.innerWidth, h: window.innerHeight };
    let layout = stageLayout({ w: W, h: H }, view, safe, dpr);
    placeStage(layout, dpr);
    const heights = { outside: heightAt("outside"), compact: heightAt("compact") };
    const room = outsideHudRoom(safe.top, heights);
    if (view.h > view.w && room > layout.stageY / dpr) {
      const bottom = safe.bottom + touchHeight(view.w, view.h);
      const lowered = stageLayout({ w: W, h: H }, view, safe, dpr, { top: room, bottom });
      if (lowered.stageY / dpr >= room) {
        layout = lowered;
        placeStage(layout, dpr);
      }
    }
    document.body.dataset.hud = hudPlace(layout.stageY / dpr, safe.top, heights);
    setHudReach(reachInStage());
    measureCrystalWatch();
    const { cols, rows } = layout;
    const key = [cols, rows, layout.artLeft, layout.artTop].join();
    if (!ctx || key === painted) return;
    painted = key;
    backdrop.width = cols;
    backdrop.height = rows;
    const image = ctx.createImageData(cols, rows);
    paintBackdrop(image, layout.artLeft, layout.artTop);
    ctx.putImageData(image, 0, 0);
  };
  // moving the window to a screen with another pixel density changes the scale without always firing resize
  const watchDensity = () =>
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
      "change",
      () => {
        fit();
        watchDensity();
      },
      { once: true },
    );
  // a new era repaints the world around the stage in its own colors
  onSceneChange(() => {
    painted = "";
    fit();
  });
  addEventListener("resize", fit);
  // a run starting with another hero resizes the HUD and its rows, which may then fit above the stage or no longer fit;
  // the fit waits a frame, since moving the HUD resizes it again inside the observer
  if (hud) {
    const resized = new ResizeObserver(() => requestAnimationFrame(fit));
    resized.observe(hud);
  }
  document.addEventListener("fullscreenchange", fit);
  // the HUD's rows are measured in its pixel fonts, which may still be loading at the first fit
  document.fonts.addEventListener("loadingdone", fit);
  watchDensity();
  fit();
}
