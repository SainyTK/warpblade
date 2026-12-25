import type { Scene } from "three";
import { VIEW } from "../constants";
import { setRamp } from "../gpu/color";
import { HASH, RAMP } from "../gpu/glsl";
import { place } from "../gpu/placedMaterial";
import type { Projection } from "../projection";
import { fxMaterial } from "./fxMaterial";
import { fxPool } from "./fxPool";
import { type LiveOf, progress } from "./live";
import { ringGrowth } from "./ringGrowth";

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform float uOuter;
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
  float turn = atan(p.y, p.x);
  float taper = 0.55 + 0.45 * sin(turn + uSeed * 6.2831853);
  float th = max(1.0, 3.0 * (1.0 - t) * taper);
  float depth = uOuter - r;
  if (depth < 0.0 || depth >= th) {
    discard;
  }
  float gaps = noise21(vec2(turn * 5.0 + uSeed * 40.0, uSeed * 7.0));
  if (gaps < smoothstep(0.3, 1.0, t) * 0.85) {
    discard;
  }
  int level = t < 0.2 && depth < 1.0 ? 0 : t < 0.55 ? 1 : t < 0.8 ? 2 : 3;
  outColor = rampBand(level, 1.0);
}
`;

const MARGIN = 2;

const makeMaterial = () => fxMaterial(FRAGMENT, { uOuter: { value: 0 }, uExtent: { value: 0 }, uSeed: { value: 0 } });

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
      u.uExtent.value = extent;
      u.uSeed.value = live.seed;
      const t = progress(live);
      u.uT.value = t;
      u.uOuter.value = radius * ringGrowth(t);
      const cx = Math.round(view.x(cue.x));
      const cy = Math.round(view.y(cue.y));
      place(u, cx - extent, cy - extent, extent * 2, 0, 0, extent * 2);
    },
  };
}
