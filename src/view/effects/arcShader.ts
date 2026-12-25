import { HASH, RAMP } from "../gpu/glsl";

export const ARC_FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform float uRadius;
uniform float uWidth;
uniform float uFrom;
uniform float uSweep;
uniform float uDir;
uniform float uExtent;
uniform float uFace;
uniform float uSeed;
uniform float uT;
in vec2 vLocal;
${HASH}
${RAMP}
float easeOut(float x) {
  float k = 1.0 - x;
  return 1.0 - k * k * k * k;
}
float profile(float s) {
  return pow(sin(3.14159265 * pow(s, 1.35)), 0.7);
}
void main() {
  vec2 p = (vLocal - 0.5) * 2.0 * uExtent;
  p.x *= uFace;
  p.y = -p.y;
  float r = length(p);
  float a = mod((degrees(atan(p.y, p.x)) - uFrom) * uDir, 360.0);
  float t = uT;
  float head = uSweep * easeOut(clamp(t / 0.3, 0.0, 1.0));
  float tail = uSweep * pow(clamp((t - 0.04) / 0.96, 0.0, 1.0), 1.7);
  float depth = uRadius - r;
  if (depth < 0.0) {
    float lead = tail - uSweep * 0.18 * (1.0 - t);
    if (depth > -1.0 && t < 0.5 && a <= head && a >= lead) {
      outColor = rampBand(1, 1.0);
      return;
    }
    discard;
  }
  if (a > head || a < tail) {
    discard;
  }
  float s = (a - tail) / max(head - tail, 0.001);
  float grow = sqrt(clamp(t / 0.12, 0.0, 1.0)) * (1.0 - 0.5 * smoothstep(0.45, 1.0, t));
  float w = uWidth * profile(s) * grow;
  if (depth > w) {
    discard;
  }
  float d = depth / max(w, 1.0);
  float bandW = max(1.5, uWidth * 0.11);
  float band = floor(depth / bandW);
  float rnd = hash11(band * 1.37 + uSeed * 91.0);
  float erode = smoothstep(0.2, 1.0, t);
  float along = a * radians(1.0) * uRadius;
  float start = d * d * 0.8 + rnd * 0.35 * d + erode * (0.25 + 0.75 * rnd) - 0.08;
  start += (noise21(vec2(along * 0.25, band * 3.1 + uSeed * 17.0)) - 0.5) * 0.12 * d;
  if (s < start) {
    discard;
  }
  float tip = clamp((s - start) / 0.25, 0.0, 1.0);
  float heat = (1.0 - d) * (0.45 + 0.55 * s) * (1.0 - 0.55 * erode) * (0.55 + 0.45 * tip);
  heat += 0.5 * (1.0 - smoothstep(0.0, 0.2, t));
  int level = heat > 0.66 ? 0 : heat > 0.46 ? 1 : heat > 0.28 ? 2 : 3;
  outColor = rampBand(level, 1.0);
}
`;
