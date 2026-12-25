import { SURGE } from "../../constants/crystalSurge";
import { PAL } from "../../constants/palette";
import { GROUND } from "../../constants/stage";
import { ellipseRing, glow, hairline, place, polygon } from "../../engine/frame";
import type { Effect } from "../../types/effect";
import type { Enemy } from "../../types/enemy";
import { PK } from "../../types/particle";
import { WHITE } from "../../utils/color";
import { grain } from "../../utils/grain";
import { clamp, ease } from "../../utils/math";
import { isRiftGate } from "../../utils/riftGate";
import { dealDamage } from "../damage";
import { fxRng, game, particles } from "../state";

const C = PAL.crystal;
const PAST_PROCS = 99;
const DOME = { flat: 0.62, spokes: 26 } as const;
const SPIKES = { count: 7, gap: 9, tall: 30, half: 3.4 } as const;

function strike(e: Enemy, x: number): void {
  const away = Math.sign(e.x - x) || 1;
  const share = e.elite ? SURGE.eliteDamage : SURGE.minionDamage;
  dealDamage(e, e.max * share, {
    fromX: x,
    kx: away * SURGE.push,
    launch: SURGE.launch,
    heavy: true,
    noFlow: true,
    proc: PAST_PROCS,
    source: "abilities",
  });
}

function crest(x: number, way: number, front: number, fade: number): void {
  for (let i = 0; i < SPIKES.count; i++) {
    const back = i * SPIKES.gap;
    if (back > front) return;
    const sx = x + way * (front - back);
    const tall = SPIKES.tall * fade * (1 - i / SPIKES.count) * (0.7 + 0.5 * grain(i, way + 3));
    if (tall < 2) continue;
    const half = SPIKES.half * (1 - i / (SPIKES.count * 1.6));
    const tip: readonly [number, number] = [sx + way * tall * 0.28, GROUND - tall];
    polygon([[sx - half, GROUND], tip, [sx + half, GROUND]], i < 2 ? C[4] : C[3], 0.9);
    polygon([[sx, GROUND], tip, [sx + way * half, GROUND]], i < 2 ? WHITE : C[5], 0.8);
  }
}

export function createSurgeWave(x: number): Effect {
  const struck = new Set<Enemy>();
  let t = 0;
  const front = (): number => SURGE.front.reach * ease.outQuad(clamp(t / SURGE.front.life));
  return {
    update(dt) {
      t += dt;
      const reach = front();
      for (const e of [...game.enemies]) {
        if (e.hp <= 0 || e.rank !== "minion" || isRiftGate(e) || struck.has(e) || Math.abs(e.x - x) > reach) continue;
        struck.add(e);
        strike(e, x);
      }
      for (const way of [-1, 1])
        particles.spawn(
          PK.STREAK,
          x + way * reach,
          GROUND - fxRng.range(2, 60),
          way * fxRng.range(60, 160),
          -fxRng.range(10, 60),
          0.25,
          { col: fxRng.pick([C[4], C[5], WHITE]) },
        );
      return t < SURGE.front.life * 1.25;
    },
    draw() {
      place();
      const reach = front();
      const fade = clamp(1.25 - t / SURGE.front.life);
      const tall = reach * DOME.flat;
      for (let i = 0; i < DOME.spokes; i++) {
        const a = (i / DOME.spokes) * Math.PI;
        const b = ((i + 1) / DOME.spokes) * Math.PI;
        const at = (g: number, k: number): readonly [number, number] => [
          x + Math.cos(g) * reach * k,
          GROUND - Math.sin(g) * tall * k,
        ];
        const [x0, y0] = at(a, 1);
        const [x1, y1] = at(b, 1);
        hairline(x0, y0, x1, y1, WHITE, fade);
        hairline(x0, y0 + 1, x1, y1 + 1, C[4], fade * 0.8);
        const [x2, y2] = at(a, 0.93);
        const [x3, y3] = at(b, 0.93);
        hairline(x2, y2, x3, y3, C[3], fade * 0.5);
      }
      ellipseRing(x, GROUND, reach, 4, C[5], fade, 1);
      crest(x, -1, reach, fade);
      crest(x, 1, reach, fade);
      for (const way of [-1, 1]) glow(x + way * reach, GROUND - 14, 30, C[4], 0.45 * fade);
    },
  };
}
