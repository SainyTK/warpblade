import { type OrthographicCamera, type Scene, type Texture, Vector2, type WebGLRenderer } from "three";
import { BLOOM, PASS, VIEW } from "../constants";
import { softTarget } from "../gpu/targets";
import { fullScreen } from "./fullScreen";

const BLUR = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vLocal;
void main() {
  vec2 uv = vec2(vLocal.x, 1.0 - vLocal.y);
  vec3 c = texture(uSource, uv).rgb * 0.227;
  c += texture(uSource, uv + uStep * 1.385).rgb * 0.316;
  c += texture(uSource, uv - uStep * 1.385).rgb * 0.316;
  c += texture(uSource, uv + uStep * 3.231).rgb * 0.07;
  c += texture(uSource, uv - uStep * 3.231).rgb * 0.07;
  outColor = vec4(c, 1.0);
}
`;

export interface Bloom {
  readonly texture: Texture;
  render(renderer: WebGLRenderer, scene: Scene, camera: OrthographicCamera): void;
}

export function bloom(): Bloom {
  const source = softTarget(VIEW.width / 2, VIEW.height / 2);
  const w = VIEW.width / BLOOM.scale;
  const h = VIEW.height / BLOOM.scale;
  const across = softTarget(w, h);
  const down = softTarget(w, h);
  const blur = fullScreen(BLUR, { uSource: { value: null as Texture | null }, uStep: { value: new Vector2() } });
  return {
    texture: down.texture,
    render(renderer, scene, camera) {
      renderer.setRenderTarget(source);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      camera.layers.set(PASS.effect);
      renderer.render(scene, camera);
      blur.uniforms.uSource.value = source.texture;
      blur.uniforms.uStep.value.set(2 / source.width, 0);
      blur.render(renderer, camera, across);
      blur.uniforms.uSource.value = across.texture;
      blur.uniforms.uStep.value.set(0, 1 / h);
      blur.render(renderer, camera, down);
    },
  };
}
