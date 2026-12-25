import type { Scene, WebGLRenderer } from "three";
import type { VfxCue, ViewLayer } from "../../types/stageView";
import { GHOST, LAYER_ORDER, ORDER } from "../constants";
import { emptyScreen, readScreen, type ScreenState } from "../post/screenState";
import type { Projection } from "../projection";
import type { SpriteLayer } from "../sprites/spriteLayer";
import { arcFx } from "./arcFx";
import { bookFx } from "./bookFx";
import { lineFx } from "./lineFx";
import { isKind, type Live, progress } from "./live";
import { liveList } from "./liveList";
import { ringFx } from "./ringFx";
import { sparks } from "./sparks";
import { trails } from "./trails";
import { loadAtlas } from "./vfxAtlas";

export interface EffectLayer {
  step(cues: readonly VfxCue[], dt: number): void;
  draw(view: Projection, sprites: SpriteLayer, dt: number): ScreenState;
  clear(): void;
}

const orderIn = (layer: ViewLayer | undefined, slot: number, k: number): number =>
  LAYER_ORDER[layer ?? "front"] * ORDER.layerStep + slot + k;

export function effectLayer(scene: Scene, renderer: WebGLRenderer, reducedMotion: boolean): EffectLayer {
  const list = liveList(reducedMotion);
  const books = bookFx(scene, loadAtlas(renderer));
  const arcs = arcFx(scene);
  const lines = lineFx(scene);
  const rings = ringFx(scene);
  const pools = [books, arcs, lines, rings];
  const sparkField = sparks(scene);
  const ribbons = trails(scene);
  const screen = emptyScreen();
  const start = (live: Live) => {
    if (isKind(live, "sparks")) {
      sparkField.spawn(live.cue, live.thin);
    }
  };
  return {
    step(cues, dt) {
      const rest: VfxCue[] = [];
      for (const cue of cues) {
        if (cue.kind === "trail") {
          ribbons.add(cue);
        } else {
          rest.push(cue);
        }
      }
      list.intake(rest);
      list.advance(dt, start);
    },
    draw(view, sprites, dt) {
      for (const pool of pools) {
        pool.begin();
      }
      let drawn = 0;
      for (const live of list.all) {
        if (live.wait > 0) {
          continue;
        }
        drawn++;
        if (isKind(live, "book")) {
          books.draw(live, orderIn(live.cue.layer, ORDER.effect, drawn), view);
        } else if (isKind(live, "arc")) {
          arcs.draw(live, orderIn(live.cue.layer, ORDER.effect, drawn), view);
        } else if (isKind(live, "line")) {
          lines.draw(live, orderIn(live.cue.layer, ORDER.effect, drawn), view);
        } else if (isKind(live, "ring")) {
          rings.draw(live, orderIn(live.cue.layer, ORDER.effect, drawn), view);
        } else if (isKind(live, "ghost")) {
          const { sprite, color } = live.cue;
          const look = { alpha: GHOST.alpha * (1 - progress(live)), tint: color, fill: GHOST.fill };
          sprites.add(sprite, orderIn(sprite.layer ?? "body", ORDER.ghost, drawn), view, look);
        }
      }
      for (const pool of pools) {
        pool.end();
      }
      sparkField.update(dt, view);
      const ribbonCount = ribbons.update(dt, view);
      readScreen(list.all, view, screen);
      screen.glow = drawn > 0 || sparkField.alive > 0 || ribbonCount > 0;
      return screen;
    },
    clear() {
      list.clear();
      sparkField.clear();
      ribbons.clear();
      for (const pool of pools) {
        pool.clear();
      }
    },
  };
}
