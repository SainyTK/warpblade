import {
  CustomBlending,
  DoubleSide,
  GLSL3,
  type IUniform,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  Vector2,
} from "three";
import { PLACED_VERTEX } from "./glsl";

export interface PlacedUniforms {
  uOrigin: IUniform<Vector2>;
  uAxisX: IUniform<Vector2>;
  uAxisY: IUniform<Vector2>;
}

export const placedUniforms = (): PlacedUniforms => ({
  uOrigin: { value: new Vector2() },
  uAxisX: { value: new Vector2(1, 0) },
  uAxisY: { value: new Vector2(0, 1) },
});

export function placedMaterial<U extends Record<string, IUniform>>(
  fragmentShader: string,
  uniforms: U & PlacedUniforms,
): ShaderMaterial & { uniforms: U & PlacedUniforms } {
  const material = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: PLACED_VERTEX,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
  });
  return material as ShaderMaterial & { uniforms: U & PlacedUniforms };
}

export function place(u: PlacedUniforms, ox: number, oy: number, ax: number, ay: number, bx: number, by: number): void {
  u.uOrigin.value.set(ox, oy);
  u.uAxisX.value.set(ax, ay);
  u.uAxisY.value.set(bx, by);
}
