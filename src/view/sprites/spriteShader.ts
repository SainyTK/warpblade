import { HASH } from "../gpu/glsl";

export const SPRITE_FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform sampler2D uSheet;
uniform vec4 uFrame;
uniform float uAlpha;
uniform vec3 uTint;
uniform float uTintAmount;
uniform vec3 uRim;
uniform float uRimOn;
uniform float uDissolve;
uniform float uSeed;
uniform float uAdd;
uniform float uFill;
in vec2 vLocal;
${HASH}
float solid(ivec2 q) {
  if (q.x < 0 || q.y < 0 || q.x >= int(uFrame.z) || q.y >= int(uFrame.w)) {
    return 0.0;
  }
  return step(0.5, texelFetch(uSheet, ivec2(uFrame.xy) + q, 0).a);
}
vec4 shown(vec3 c) {
  return vec4(c * uAlpha, uAlpha * (1.0 - uAdd));
}
void main() {
  ivec2 q = ivec2(floor(vLocal * (uFrame.zw + 2.0) - 1.0));
  bool inside = solid(q) > 0.5;
  float n = noise21(vec2(q) * 0.21 + uSeed) * 0.75 + hash21(vec2(q) + uSeed) * 0.25;
  if (uDissolve > 0.0 && n < uDissolve) {
    discard;
  }
  if (!inside) {
    float near = solid(q + ivec2(1, 0)) + solid(q - ivec2(1, 0)) + solid(q + ivec2(0, 1)) + solid(q - ivec2(0, 1));
    if (uRimOn < 0.5 || near < 0.5) {
      discard;
    }
    outColor = shown(uRim);
    return;
  }
  vec3 c = mix(texelFetch(uSheet, ivec2(uFrame.xy) + q, 0).rgb, uTint, uTintAmount);
  if (uDissolve > 0.0 && n < uDissolve + 0.07) {
    c = uRimOn > 0.5 ? uRim : mix(uTint, vec3(1.0), 0.5);
  }
  outColor = shown(c) * uFill;
}
`;
