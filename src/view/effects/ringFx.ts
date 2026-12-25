import type { Scene } from "three";
import { VIEW } from "../constants";
import { setRamp } from "../gpu/color";
import { HASH, RAMP } from "../gpu/glsl";
import { place } from "../gpu/placedMaterial";
import type { Projection } from "../projection";
import { fxMaterial } from "./fxMaterial";
import { fxPool } from "./fxPool";
import { type LiveOf, progress } from "./live";

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform float uRadius;
uniform float uExtent;
uniform float uSeed;
uniform float uT;
in vec2 vLocal;
${HASH}
${RAMP}
void main() {
  vec2 p = (vLocal - 0.5) * 2.0 * uExtent;
  float r = length(p);
  float t = uT;
  float outer = uRadius * (0.15 + 0.85 * (1.0 - pow(1.0 - t, 3.0)));
  float th = max(1.5, uRadius * 0.22 * pow(1.0 - t, 1.3));
  float depth = outer - r;
  if (depth < 0.0 || depth > th) {
    discard;
  }
  float gaps = noise21(vec2(atan(p.y, p.x) * 5.0 + uSeed * 40.0, uSeed * 7.0));
  if (gaps < smoothstep(0.35, 1.0, t) * 0.8) {
    discard;
  }
  float d = depth / th;
  float heat = (1.0 - d) * (1.0 - 0.6 * t) + 0.4 * (1.0 - smoothstep(0.0, 0.15, t));
  int level = heat > 0.62 ? 0 : heat > 0.42 ? 1 : heat > 0.25 ? 2 : 3;
  outColor = rampBand(level, 1.0);
}
`;

const MARGIN = 2;

const makeMaterial = () => fxMaterial(FRAGMENT, { uRadius: { value: 0 }, uExtent: { value: 0 }, uSeed: { value: 0 } });

export function ringFx(scene: Scene) {
  const pool = fxPool(scene, makeMaterial);
  return {
    ...pool,
    draw(live: LiveOf<"ring">, order: number, view: Projection) {
      const { cue } = live;
      const mesh = pool.next();
      mesh.renderOrder = order;
      const u = mesh.material.uniforms;
      setRamp(u.uRamp.value, cue.ramp);
      const radius = cue.radius * VIEW.res;
      const extent = radius + MARGIN;
      u.uRadius.value = radius;
      u.uExtent.value = extent;
      u.uSeed.value = live.seed;
      u.uT.value = progress(live);
      const cx = Math.round(view.x(cue.x));
      const cy = Math.round(view.y(cue.y));
      place(u, cx - extent, cy - extent, extent * 2, 0, 0, extent * 2);
    },
  };
}
