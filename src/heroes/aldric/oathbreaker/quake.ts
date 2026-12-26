import { formRamp, slam, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { drinkQuake } from "./bloodPrice";
import { harvestShare } from "./harvest";
import { WRATH } from "./wrath";

const QUAKE = { radius: 46, perWrath: 0.9, power: 1.6, powerPerWrath: 0.045, far: 1.4, launch: -200 } as const;

export function quake(run: MoveRun): void {
  drinkQuake(burstQuake(run.n, harvestShare()));
}

export function burstQuake(wrath: number, share = 1): number {
  const reach = (QUAKE.radius + QUAKE.perWrath * wrath) * (tech("al_ob_quake") > 0 ? QUAKE.far : 1);
  const hits = strikeAround(
    hero.x,
    hero.y - 8,
    reach,
    {
      power: (QUAKE.power + QUAKE.powerPerWrath * wrath) * share,
      breaks: 1 + Math.floor(wrath / 25),
      push: 120,
      launch: QUAKE.launch,
      weight: wrath >= WRATH.mark ? "crush" : "heavy",
    },
    { kind: "heavy", move: "quake" },
  );
  slam(hero.x, hero.y, reach * 1.2);
  vfx({ kind: "book", book: "flame", x: hero.x, y: hero.y - 10, ramp: formRamp(), size: reach * 0.8, life: 0.3 });
  if (wrath >= WRATH.mark) {
    vfx({ kind: "punch", x: hero.x, y: hero.y - 12, zoom: 0.06, life: 0.3 });
    shake(0.3, 4);
  }
  return hits.length;
}
