import type { Scene } from "three";
import { CROWD, VIEW } from "../constants";
import { setRamp } from "../gpu/color";
import { place } from "../gpu/placedMaterial";
import type { Projection } from "../projection";
import { ARC_FRAGMENT } from "./arcShader";
import { fxMaterial } from "./fxMaterial";
import { fxPool } from "./fxPool";
import { type LiveOf, progress } from "./live";

const HAIRLINE = 3;

const makeMaterial = () =>
  fxMaterial(ARC_FRAGMENT, {
    uRadius: { value: 0 },
    uWidth: { value: 0 },
    uFrom: { value: 0 },
    uSweep: { value: 0 },
    uDir: { value: 1 },
    uExtent: { value: 0 },
    uFace: { value: 1 },
    uSeed: { value: 0 },
    uThin: { value: 0 },
  });

export function arcFx(scene: Scene) {
  const pool = fxPool(scene, makeMaterial);
  return {
    ...pool,
    draw(live: LiveOf<"arc">, order: number, view: Projection) {
      const { cue } = live;
      const mesh = pool.next();
      mesh.renderOrder = order;
      const u = mesh.material.uniforms;
      setRamp(u.uRamp.value, cue.ramp);
      const radius = cue.radius * VIEW.res;
      const extent = radius + HAIRLINE;
      const squash = cue.squash ?? 1;
      u.uRadius.value = radius;
      u.uWidth.value = cue.width * VIEW.res * (live.thin ? CROWD.width : 1);
      u.uThin.value = live.thin ? 1 : 0;
      u.uFrom.value = cue.from;
      u.uSweep.value = Math.min(360, Math.abs(cue.to - cue.from));
      u.uDir.value = cue.to < cue.from ? -1 : 1;
      u.uExtent.value = extent;
      u.uFace.value = cue.face < 0 ? -1 : 1;
      u.uSeed.value = live.seed;
      u.uT.value = progress(live);
      const cx = Math.round(view.x(cue.x));
      const cy = Math.round(view.y(cue.y));
      place(u, cx - extent, cy - extent * squash, extent * 2, 0, 0, extent * 2 * squash);
    },
  };
}
