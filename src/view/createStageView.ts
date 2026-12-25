import { Scene } from "three";
import { prefersReducedMotion } from "../services/reducedMotion";
import { LAYER_ORDER, ORDER, VIEW } from "./constants";
import { effectLayer } from "./effects/effectLayer";
import { pixelCamera } from "./gpu/camera";
import { createRenderer } from "./gpu/renderer";
import { pixelTarget } from "./gpu/targets";
import { bloom } from "./post/bloom";
import { postPass } from "./post/postPass";
import { projection } from "./projection";
import { baseLayer } from "./screen/baseLayer";
import { screenTexture } from "./screen/screenTexture";
import { createSheets } from "./sprites/sheets";
import { spriteLayer } from "./sprites/spriteLayer";
import type { StageView } from "./types";

export function createStageView(canvas: HTMLCanvasElement): StageView {
  const renderer = createRenderer(canvas);
  const camera = pixelCamera();
  const scene = new Scene();
  const base = screenTexture();
  const overlay = screenTexture();
  const ground = baseLayer(base.texture);
  scene.add(ground.mesh);
  const sheets = createSheets(renderer);
  const sprites = spriteLayer(scene, sheets);
  const effects = effectLayer(scene, renderer, prefersReducedMotion());
  const picture = pixelTarget(VIEW.width, VIEW.height);
  const glow = bloom();
  const post = postPass(picture.texture, overlay.texture, glow.texture);
  return {
    canvas,
    draw(frame) {
      base.upload(frame.base);
      overlay.upload(frame.overlay);
      const view = projection(frame);
      effects.step(frame.cues, frame.dt);
      sprites.begin();
      frame.sprites.forEach((sprite, i) => {
        sprites.add(sprite, LAYER_ORDER[sprite.layer ?? "body"] * ORDER.layerStep + ORDER.sprite + i, view);
      });
      const screen = effects.draw(view, sprites, frame.dt);
      sprites.end();
      ground.setHush(screen.hush);
      renderer.setRenderTarget(picture);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      camera.layers.enableAll();
      renderer.render(scene, camera);
      if (screen.glow) {
        glow.render(renderer, scene, camera);
      }
      post.render(renderer, camera, screen);
    },
    loadSheet: (id, dye) => sheets.load(id, dye ?? null),
    sheetReady: (id) => sheets.ready(id),
    reset() {
      effects.clear();
      sprites.clear();
    },
  };
}
