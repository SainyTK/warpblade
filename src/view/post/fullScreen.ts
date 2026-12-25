import {
  type IUniform,
  Mesh,
  type OrthographicCamera,
  Scene,
  type ShaderMaterial,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";
import { VIEW } from "../constants";
import { place, placedMaterial, placedUniforms } from "../gpu/placedMaterial";
import { unitQuad } from "../gpu/quad";

export interface FullScreen<U> {
  uniforms: U;
  render(renderer: WebGLRenderer, camera: OrthographicCamera, target: WebGLRenderTarget | null): void;
}

export function fullScreen<U extends Record<string, IUniform>>(fragment: string, uniforms: U): FullScreen<U> {
  const placed = placedUniforms();
  const material: ShaderMaterial = placedMaterial(fragment, { ...placed, ...uniforms });
  material.transparent = false;
  place(placed, 0, 0, VIEW.width, 0, 0, VIEW.height);
  const mesh = new Mesh(unitQuad(), material);
  mesh.frustumCulled = false;
  mesh.layers.enableAll();
  const scene = new Scene();
  scene.add(mesh);
  return {
    uniforms: material.uniforms as U,
    render(renderer, camera, target) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    },
  };
}
