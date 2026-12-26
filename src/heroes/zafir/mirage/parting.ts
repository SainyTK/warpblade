import { addObject, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PLAIN_TAG } from "../shared/blows";
import type { Mirage } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { slashFrom } from "./look";

const PARTING = { reach: 64, far: 2, speed: 230, power: 0.8, push: 30, beat: 0.09, edge: 12 } as const;
const BODY = { half: 24, height: 38 } as const;
const FRAMES = ["spin1b", "spin2b", "turnB"] as const;

export function partWays(m: Mirage, dir: number): void {
  const rank = tech("za_mir_part");
  if (rank === 0) {
    return;
  }
  const reach = PARTING.reach * (rank > 1 ? PARTING.far : 1);
  const { left, right } = stageBounds();
  const struck = new Set<Enemy>();
  let gone = 0;
  let beat = 0;
  let turns = 0;
  addObject({
    step(dt) {
      if (m.gone) {
        return false;
      }
      const travel = Math.min(PARTING.speed * dt, reach - gone);
      gone += travel;
      m.x = Math.min(right - PARTING.edge, Math.max(left + PARTING.edge, m.x + dir * travel));
      beat -= dt;
      if (beat <= 0) {
        beat = PARTING.beat;
        m.frame = FRAMES[turns % FRAMES.length];
        turns++;
        slashFrom(m, BODY.half, 200, -160, 8);
      }
      const hits = strike(
        [m.x - BODY.half, m.y - BODY.height, m.x + BODY.half, m.y],
        { power: PARTING.power * momentumPower(), push: rank > 1 ? 0 : PARTING.push, around: true, tag: PLAIN_TAG },
        { kind: "light", move: "parting", but: struck, fromX: m.x - dir * BODY.half },
      );
      for (const { foe } of hits) {
        struck.add(foe);
      }
      if (rank > 1) {
        for (const foe of struck) {
          if (foe.hp > 0 && foe.rank === "minion" && game.enemies.includes(foe)) {
            foe.x += dir * travel;
          }
        }
      }
      return gone < reach;
    },
  });
}
