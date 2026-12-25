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
uniform float uThin;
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
  float head = uSweep * easeOut(clamp(t / 0.3 + 0.18, 0.0, 1.0));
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
  float erode = smoothstep(0.15, 1.0, t);
  float along = a * radians(1.0) * uRadius;
  float bandW = max(2.0, uWidth * 0.15);
  float lane = depth / bandW + (noise21(vec2(along * 0.045, uSeed * 9.0)) - 0.5) * 1.3;
  float band = floor(lane);
  float rnd = hash11(band * 1.37 + uSeed * 91.0);
  float gap = hash11(band * 4.11 + uSeed * 13.0);
  if (d > 0.3 && gap < 0.2 + 0.35 * erode) {
    discard;
  }
  float start = d * 0.7 + (rnd - 0.5) * 0.55 * d + erode * (0.3 + 0.7 * rnd) - 0.05;
  start += (noise21(vec2(along * 0.3, band * 3.1 + uSeed * 17.0)) - 0.5) * 0.1;
  if (s < start) {
    discard;
  }
  float tip = clamp((s - start) / 0.35, 0.0, 1.0);
  float across = abs(fract(lane) - 0.5);
  if (d > 0.22 && across > mix(0.08, 0.5, sqrt(tip))) {
    discard;
  }
  float heat = pow(1.0 - d, 1.4) * (0.35 + 0.65 * s) * (1.0 - 0.6 * erode) * (0.3 + 0.7 * tip);
  heat += 0.45 * (1.0 - smoothstep(0.0, 0.15, t));
  if (depth < 1.5 && s > 0.25 && erode < 0.7) {
    heat = 1.0;
  }
  int level = max(heat > 0.74 ? 0 : heat > 0.5 ? 1 : heat > 0.3 ? 2 : 3, int(uThin));
  outColor = rampBand(level, 1.0);
}
`;
