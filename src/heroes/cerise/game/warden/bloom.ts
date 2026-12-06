import { fxRng, hero, lights, particles } from "../../../../game/state";
import { PK } from "../../../../types/particle";
import { BLOOM } from "../../constants/warden";
import { WARDEN_RAMP } from "../../look/warden/colors";

/** a Bloom Riposte leaves the parry: a small burst of crimson petals at the blade's tip marks the cancel */
export function bloomPetals(): void {
  const x = hero.x + hero.face * BLOOM.tip[0];
  const y = hero.y + BLOOM.tip[1];
  for (let i = 0; i < BLOOM.petals; i++) {
    const angle = (i / BLOOM.petals) * Math.PI * 2 + fxRng.range(-0.3, 0.3);
    particles.spawn(
      PK.SHARD,
      x + Math.cos(angle) * BLOOM.spread,
      y + Math.sin(angle) * BLOOM.spread,
      Math.cos(angle) * fxRng.range(30, 60) + hero.face * 40,
      Math.sin(angle) * fxRng.range(30, 60) - 20,
      fxRng.range(0.25, 0.45),
      { col: WARDEN_RAMP[fxRng.pick([3, 4])], size: fxRng.range(1, 1.6) },
    );
  }
  lights.add(x, y, 12, WARDEN_RAMP[3], 0.7, 0.2);
}
