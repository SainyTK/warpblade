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
  float wild = smoothstep(26.0, 38.0, uWidth);
  float tailward = 1.0 - s;
  float erode = smoothstep(0.15, 1.0, t);
  float along = a * radians(1.0) * uRadius;
  float bandW = max(2.0, uWidth * mix(0.15, 0.12, wild));
  float lane = depth / bandW + (noise21(vec2(along * 0.045, uSeed * 9.0)) - 0.5) * (1.3 + wild);
  float band = floor(lane);
  float rnd = hash11(band * 1.37 + uSeed * 91.0);
  float gap = hash11(band * 4.11 + uSeed * 13.0);
  if (d > 0.3 - 0.12 * wild && gap < 0.15 + 0.35 * erode + 0.15 * wild) {
    discard;
  }
  float across = abs(fract(lane) - 0.5);
  float seg = along / mix(11.0, 7.0, wild) + lane * 0.6;
  float fp = fract(seg);
  float breaking = tailward * tailward * (0.35 + 0.45 * wild) + 0.3 * erode * tailward;
  if (d > 0.12 && hash21(vec2(band * 7.3 + uSeed * 5.0, floor(seg))) < breaking * 1.5) {
    float g = 0.2 + 0.45 * min(1.0, breaking);
    if (fp < g || across > 0.5 * smoothstep(g, g + 0.45, fp)) {
      discard;
    }
  }
  float start = d * 0.7 + (rnd - 0.5) * (0.55 + 0.5 * wild) * d + erode * (0.3 + 0.7 * rnd) - 0.05;
  start += (noise21(vec2(along * 0.3, band * 3.1 + uSeed * 17.0)) - 0.5) * (0.1 + 0.25 * wild * tailward);
  if (s < start) {
    discard;
  }
  float tip = clamp((s - start) / 0.35, 0.0, 1.0);
  if (d > 0.22 - 0.1 * wild && across > mix(0.06, 0.5, sqrt(tip))) {
    discard;
  }
  if (depth < 2.0 && tailward > 0.45 && noise21(vec2(along * 0.18, uSeed * 3.0)) < (tailward - 0.45) * (0.6 + 1.2 * wild)) {
    discard;
  }
  float heat = pow(1.0 - d, 1.4) * (0.35 + 0.65 * s) * (1.0 - 0.6 * erode) * (0.3 + 0.7 * tip);
  heat += 0.45 * (1.0 - smoothstep(0.0, 0.15, t));
  if (depth < 1.5 + wild && s > 0.2 && erode < 0.8) {
    heat = 1.0;
  }
  if (s > 0.84 && d < 0.65 && erode < 0.9) {
    heat = max(heat, 0.8);
  }
  int level = max(heat > 0.74 ? 0 : heat > 0.5 ? 1 : heat > 0.3 ? 2 : 3, int(uThin));
  outColor = rampBand(level, 1.0);
}
`;
