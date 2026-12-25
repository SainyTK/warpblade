import { type DataTexture, Mesh } from "three";
import { PASS, VIEW } from "../constants";
import { place, placedMaterial, placedUniforms } from "../gpu/placedMaterial";
import { unitQuad } from "../gpu/quad";

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform sampler2D uBase;
uniform float uHush;
void main() {
  ivec2 p = ivec2(int(gl_FragCoord.x), ${VIEW.height - 1} - int(gl_FragCoord.y));
  vec4 texel = texelFetch(uBase, p, 0);
  vec3 c = texel.rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, vec3(lum * 0.86), uHush);
  outColor = vec4(c, step(0.5, texel.a));
}
`;

export interface BaseLayer {
  mesh: Mesh;
  setHush(amount: number): void;
}

export function baseLayer(base: DataTexture): BaseLayer {
  const material = placedMaterial(FRAGMENT, { ...placedUniforms(), uBase: { value: base }, uHush: { value: 0 } });
  material.transparent = false;
  place(material.uniforms, 0, 0, VIEW.width, 0, 0, VIEW.height);
  const mesh = new Mesh(unitQuad(), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  mesh.layers.set(PASS.base);
  return {
    mesh,
    setHush(amount) {
      material.uniforms.uHush.value = amount;
    },
  };
}
