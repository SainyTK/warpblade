import { BLOOM, RINGS, SPEED_LINES, VIEW } from "../constants";
import { HASH } from "../gpu/glsl";

export const POST_FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform sampler2D uScene;
uniform sampler2D uOverlay;
uniform sampler2D uBloom;
uniform vec3 uPunch;
uniform vec4 uRings[${RINGS.most}];
uniform float uRingWidth[${RINGS.most}];
uniform int uRingCount;
uniform int uImpact;
uniform vec3 uImpactLight;
uniform vec3 uInk;
uniform vec4 uSpeed;
uniform vec3 uSpeedColor;
uniform float uBloomStrength;
${HASH}
const vec2 SIZE = vec2(${VIEW.width}.0, ${VIEW.height}.0);
const float FLOOR = ${BLOOM.bleachFloor.toFixed(4)};
float unbleached(vec3 c, vec3 l) {
  vec3 s = c + l;
  if (min(s.r, min(s.g, s.b)) <= FLOOR) {
    return 1.0;
  }
  vec3 k = vec3(
    l.r > 0.0 ? (FLOOR - c.r) / l.r : (c.r <= FLOOR ? 1.0 : 0.0),
    l.g > 0.0 ? (FLOOR - c.g) / l.g : (c.g <= FLOOR ? 1.0 : 0.0),
    l.b > 0.0 ? (FLOOR - c.b) / l.b : (c.b <= FLOOR ? 1.0 : 0.0)
  );
  return max(max(k.r, max(k.g, k.b)), 0.0);
}
vec4 sceneAt(vec2 s) {
  vec2 p = clamp(floor(s), vec2(0.0), SIZE - 1.0);
  return texelFetch(uScene, ivec2(int(p.x), int(SIZE.y - 1.0 - p.y)), 0);
}
float lumOf(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}
vec3 impactTone(vec3 c, bool figure) {
  bool bright = lumOf(c) > 0.45;
  if (uImpact == 1) {
    return figure ? uInk : bright ? uImpactLight : mix(uImpactLight, uInk, 0.22);
  }
  return figure ? uImpactLight : bright ? uInk : mix(uInk, uImpactLight, 0.16);
}
vec2 bend(vec2 s) {
  for (int i = 0; i < ${RINGS.most}; i++) {
    if (i >= uRingCount) {
      break;
    }
    vec2 d = s - uRings[i].xy;
    float r = length(d);
    float k = (r - uRings[i].z) / uRingWidth[i];
    if (abs(k) < 1.0 && r > 0.5) {
      float c = cos(k * 1.5707963);
      s -= d / r * uRings[i].w * c * c;
    }
  }
  return s;
}
bool speedLine(vec2 q) {
  if (uSpeed.z <= 0.0) {
    return false;
  }
  vec2 d = q - uSpeed.xy;
  float reach = length(SIZE);
  float r = length(d) / reach;
  float turn = atan(d.y, d.x) / 6.2831853 + 0.5;
  float ray = floor(turn * ${SPEED_LINES.rays}.0);
  float tick = floor(uSpeed.w * ${SPEED_LINES.rate}.0);
  float pick = hash11(ray * 7.13 + tick * 1.7);
  if (pick < 1.0 - 0.8 * uSpeed.z) {
    return false;
  }
  float start = ${SPEED_LINES.inner} + hash11(ray * 3.7 + tick) * 0.22;
  if (r < start) {
    return false;
  }
  float halfWidth = 0.05 + 0.3 * smoothstep(start, start + 0.5, r);
  return abs(fract(turn * ${SPEED_LINES.rays}.0) - 0.5) < halfWidth;
}
void main() {
  vec2 q = vec2(gl_FragCoord.x, SIZE.y - gl_FragCoord.y);
  vec2 cam = uPunch.xy + (q - uPunch.xy) / (1.0 + uPunch.z);
  vec2 s = clamp(floor(bend(cam)), vec2(0.0), SIZE - 1.0);
  vec4 picture = sceneAt(s);
  vec3 c = picture.rgb;
  vec2 art = (floor(s / ${VIEW.res}.0) * ${VIEW.res}.0 + ${VIEW.res / 2}.0) / SIZE;
  vec3 light = texture(uBloom, vec2(art.x, 1.0 - art.y)).rgb * uBloomStrength;
  c += light * unbleached(c, light);
  if (speedLine(q)) {
    c = uSpeedColor;
  }
  if (uImpact > 0) {
    c = impactTone(c, picture.a > 0.5);
  }
  vec2 o = clamp(floor(cam), vec2(0.0), SIZE - 1.0);
  vec4 over = texelFetch(uOverlay, ivec2(int(o.x), int(o.y)), 0);
  c = mix(c, over.rgb, over.a);
  outColor = vec4(min(c, vec3(1.0)), 1.0);
}
`;
