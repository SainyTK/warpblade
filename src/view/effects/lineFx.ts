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
uniform float uLength;
uniform float uSeed;
uniform float uT;
uniform float uThin;
in vec2 vLocal;
${HASH}
${RAMP}
void main() {
  float u = vLocal.x;
  float v = (vLocal.y - 0.5) * 2.0;
  float t = uT;
  float head = 1.0 - pow(1.0 - clamp(t / 0.22, 0.0, 1.0), 3.0);
  float tail = pow(clamp((t - 0.08) / 0.92, 0.0, 1.0), 1.5);
  if (u > head || u < tail) {
    discard;
  }
  float s = (u - tail) / max(head - tail, 0.001);
  float thick = pow(1.0 - t, 0.5) * min(1.0, s * 3.0) * min(1.0, (1.0 - s) * 6.0 + 0.15);
  float jag = (hash11(floor(u * uLength * 0.5) + uSeed * 53.0) - 0.5) * 0.3 * smoothstep(0.3, 1.0, t);
  float av = abs(v) + jag;
  if (av > thick) {
    discard;
  }
  float d = av / max(thick, 0.001);
  float heat = (1.0 - d) * (0.6 + 0.4 * s) * (1.0 - 0.5 * t) + 0.4 * (1.0 - smoothstep(0.0, 0.2, t));
  int level = max(heat > 0.62 ? 0 : heat > 0.42 ? 1 : heat > 0.25 ? 2 : 3, int(uThin));
  outColor = rampBand(level, 1.0);
}
`;

const MIN_WIDTH = 2;

const makeMaterial = () => fxMaterial(FRAGMENT, { uLength: { value: 0 }, uSeed: { value: 0 }, uThin: { value: 0 } });

export function lineFx(scene: Scene) {
  const pool = fxPool(scene, makeMaterial);
  return {
    ...pool,
    draw(live: LiveOf<"line">, order: number, view: Projection) {
      const { cue } = live;
      const ax = Math.round(view.x(cue.x));
      const ay = Math.round(view.y(cue.y));
      const dx = Math.round(view.x(cue.toX)) - ax;
      const dy = Math.round(view.y(cue.toY)) - ay;
      const length = Math.hypot(dx, dy);
      if (length < 1) {
        return;
      }
      const mesh = pool.next();
      mesh.renderOrder = order;
      const u = mesh.material.uniforms;
      setRamp(u.uRamp.value, cue.ramp);
      u.uLength.value = length;
      u.uSeed.value = live.seed;
      u.uThin.value = live.thin ? 1 : 0;
      u.uT.value = progress(live);
      const width = Math.max(MIN_WIDTH, cue.width * VIEW.res);
      const nx = (-dy / length) * width;
      const ny = (dx / length) * width;
      place(u, ax - nx / 2, ay - ny / 2, dx, dy, nx, ny);
    },
  };
}
