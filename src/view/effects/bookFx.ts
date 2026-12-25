import { type Scene, type Texture, Vector2, Vector4 } from "three";
import { CROWD, VIEW } from "../constants";
import { setRamp } from "../gpu/color";
import { RAMP } from "../gpu/glsl";
import { placeBox } from "../gpu/placeBox";
import type { Projection } from "../projection";
import { fxMaterial } from "./fxMaterial";
import { fxPool } from "./fxPool";
import { type LiveOf, progress } from "./live";
import { ATLAS } from "./vfxAtlas";

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform sampler2D uAtlas;
uniform vec2 uAtlasSize;
uniform vec4 uFrame;
uniform vec4 uSteps;
uniform float uAlpha;
uniform float uErode;
uniform float uT;
in vec2 vLocal;
${RAMP}
void main() {
  vec2 at = (uFrame.xy + clamp(vLocal, 0.0, 1.0) * uFrame.zw) / uAtlasSize;
  vec2 dx = dFdx(at);
  vec2 dy = dFdy(at);
  float shrink = max(length(dx * uAtlasSize), length(dy * uAtlasSize));
  float lum = texture(uAtlas, at).r;
  if (shrink > 1.25) {
    float lod = max(0.0, log2(shrink) - 1.5);
    vec2 a = (dx + dy) * 0.3;
    vec2 b = (dx - dy) * 0.3;
    float most = max(max(textureLod(uAtlas, at + a, lod).r, textureLod(uAtlas, at - a, lod).r),
      max(textureLod(uAtlas, at + b, lod).r, textureLod(uAtlas, at - b, lod).r));
    lum = max(lum, most);
  }
  lum -= uErode;
  if (lum < uSteps.x) {
    discard;
  }
  int level = lum >= uSteps.w ? 0 : lum >= uSteps.z ? 1 : lum >= uSteps.y ? 2 : 3;
  outColor = rampBand(level, uAlpha);
}
`;

const FRAMES = 4;

const makeMaterial = (atlas: Texture) => () =>
  fxMaterial(FRAGMENT, {
    uAtlas: { value: atlas },
    uAtlasSize: { value: new Vector2(ATLAS.width, ATLAS.height) },
    uFrame: { value: new Vector4() },
    uSteps: { value: new Vector4(ATLAS.steps.edge, ATLAS.steps.mid, ATLAS.steps.light, ATLAS.steps.core) },
    uAlpha: { value: 1 },
    uErode: { value: 0 },
  });

export function bookFx(scene: Scene, atlas: Texture) {
  const pool = fxPool(scene, makeMaterial(atlas));
  return {
    ...pool,
    draw(live: LiveOf<"book">, order: number, view: Projection) {
      const { cue } = live;
      const meta = ATLAS.books[cue.book];
      if (!meta || !atlas.image) {
        return;
      }
      const t = progress(live);
      const step = Math.min(FRAMES - 1, Math.floor(t * FRAMES));
      const within = t * FRAMES - step;
      const mesh = pool.next();
      mesh.renderOrder = order;
      const u = mesh.material.uniforms;
      setRamp(u.uRamp.value, cue.ramp);
      const [fx, fy] = meta.frames[step];
      u.uFrame.value.set(fx, fy, meta.w, meta.h);
      u.uAlpha.value = (cue.alpha ?? 1) * (live.thin ? CROWD.alpha : 1);
      u.uErode.value = within * 0.06 + (step === FRAMES - 1 ? within * 0.3 : 0) + (live.thin ? CROWD.erode : 0);
      u.uT.value = t;
      const across = cue.size * VIEW.res;
      placeBox(u, {
        x: Math.round(view.x(cue.x + (cue.vx ?? 0) * live.age)),
        y: Math.round(view.y(cue.y + (cue.vy ?? 0) * live.age)),
        w: across * (cue.stretch ?? 1),
        h: (across * meta.h) / meta.w,
        pivotX: meta.pivotX,
        pivotY: meta.pivotY,
        angle: cue.angle ?? 0,
        face: (cue.face ?? 1) < 0 ? -1 : 1,
      });
    },
  };
}
