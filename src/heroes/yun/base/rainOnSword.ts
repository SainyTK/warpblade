import { formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import { vfx } from "../../../vfx";
import { rain } from "../shared/swordRain";
import { plantedSwords } from "../shared/swords";

const AHEAD = 100;
const RAIN = { drops: 8, every: 0.07, spread: 26, power: 1, breaks: 0.4, kind: "skill", move: "rain" } as const;

export function rainOnFarthest(): void {
  const far = [...plantedSwords()].sort((a, b) => Math.abs(b.x - hero.x) - Math.abs(a.x - hero.x))[0];
  const spot: [number, number] = far ? [far.x, far.y] : [hero.x + hero.face * AHEAD, hero.y];
  vfx({ kind: "book", book: "rune", x: spot[0], y: spot[1] - 70, ramp: formRamp(), size: 64, life: 0.6 });
  rain({ ...RAIN, at: () => spot });
}
