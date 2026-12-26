import { strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";

const CHAIN = { reach: 64, far: 2, count: 2, power: 0.7, breaks: 0.5, shock: 0.25 } as const;

function chain(from: Enemy, level: number, struck: Set<Enemy>, hops: number): void {
  const reach = CHAIN.reach * (tech("ca_si_shock") > 0 ? CHAIN.far : 1);
  const [x, y] = enemyCenter(from);
  const near = game.enemies
    .filter((e) => e.hp > 0 && !struck.has(e))
    .map((e) => ({ e, gap: Math.hypot(enemyCenter(e)[0] - x, enemyCenter(e)[1] - y) }))
    .filter(({ gap }) => gap <= reach)
    .sort((a, b) => a.gap - b.gap)
    .slice(0, CHAIN.count);
  for (const { e } of near) {
    struck.add(e);
    const [tx, ty] = enemyCenter(e);
    vfx({
      kind: "book",
      book: "lightning",
      x: (x + tx) / 2,
      y: (y + ty) / 2,
      ramp: RAMPS.storm,
      size: Math.hypot(tx - x, ty - y),
      angle: (Math.atan2(y - ty, tx - x) * 180) / Math.PI,
      stretch: 0.3,
      life: 0.14,
    });
    e.shock = Math.max(e.shock, CHAIN.shock);
    strikeFoe(e, { power: CHAIN.power * level, breaks: CHAIN.breaks, push: 20 }, { kind: "core", move: "shock" });
  }
  if (hops > 0) {
    for (const { e } of near) {
      chain(e, level, struck, hops - 1);
    }
  }
}

export function shock(foe: Enemy, level: number, struck: Set<Enemy>): void {
  foe.shock = Math.max(foe.shock, CHAIN.shock);
  chain(foe, level, struck, tech("ca_si_shock") > 1 ? 1 : 0);
}
