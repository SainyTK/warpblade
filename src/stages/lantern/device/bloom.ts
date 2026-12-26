import { ellipseRing, fleck, glow, hairline, place } from "../../../engine/frame";
import type { Ramp } from "../../../types/color";
import type { Effect } from "../../../types/effect";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { TAU } from "../../../utils/math";

const BLOOM = { seconds: 0.55, reach: 30, petals: 18, trail: 0.42, sag: 9 } as const;

export function createBloom(x: number, y: number, paint: Ramp): Effect {
  let t = 0;
  return {
    update(dt) {
      t += dt;
      return t < BLOOM.seconds;
    },
    draw() {
      const u = t / BLOOM.seconds;
      const out = 1 - (1 - u) ** 3;
      const left = 1 - u;
      place();
      for (let i = 0; i < BLOOM.petals; i++) {
        const angle = (i / BLOOM.petals) * TAU;
        const reach = BLOOM.reach * out * (0.75 + 0.25 * grain(i, 6));
        const tipX = x + Math.cos(angle) * reach;
        const tipY = y + Math.sin(angle) * reach + BLOOM.sag * u * u;
        const rootX = x + Math.cos(angle) * reach * (1 - BLOOM.trail);
        const rootY = y + Math.sin(angle) * reach * (1 - BLOOM.trail) + BLOOM.sag * u * u * 0.5;
        hairline(rootX, rootY, tipX, tipY, paint[i % 2 ? 2 : 1], (k) => k * left);
        fleck(tipX, tipY, u < 0.4 ? WHITE : paint[3], left);
      }
      ellipseRing(x, y, BLOOM.reach * out * 0.55, BLOOM.reach * out * 0.55, paint[3], left * 0.8);
      glow(x, y, BLOOM.reach * 1.5, paint[2], 0.7 * left);
    },
  };
}
