export const PLACED_VERTEX = /* glsl */ `
uniform vec2 uOrigin;
uniform vec2 uAxisX;
uniform vec2 uAxisY;
out vec2 vLocal;
void main() {
  vLocal = position.xy;
  vec2 p = uOrigin + uAxisX * position.x + uAxisY * position.y;
  gl_Position = projectionMatrix * vec4(p, 0.0, 1.0);
}
`;

export const HASH = /* glsl */ `
float hash11(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise21(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`;

export const RAMP = /* glsl */ `
uniform vec3 uRamp[4];
vec4 rampBand(int level, float alpha) {
  vec3 c = uRamp[level] * alpha;
  return level <= 2 ? vec4(c, alpha) : vec4(c, 0.0);
}
`;
