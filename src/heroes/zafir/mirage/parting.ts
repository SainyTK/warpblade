import { addObject, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { game } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import { PLAIN_TAG } from "../shared/blows";
import type { Mirage } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { slashFrom } from "./look";

const PARTING = { reach: 60, far: 2, speed: 260, power: 0.6, push: 20, beat: 0.09, edge: 12 } as const;
const BODY = { half: 24, height: 38 } as const;
const FRAMES = ["spin1b", "spin2b", "turnB"] as const;

function cutPassing(m: Mirage, dir: number, struck: Set<Enemy>, push: number): void {
  const hits = strike(
    [m.x - BODY.half, m.y - BODY.height, m.x + BODY.half, m.y],
    { power: PARTING.power * momentumPower(), push, around: true, tag: PLAIN_TAG },
    { kind: "light", move: "parting", but: struck, fromX: m.x - dir * BODY.half },
  );
  for (const { foe } of hits) {
    struck.add(foe);
  }
}

function bring(caught: ReadonlySet<Enemy>, by: number): void {
  for (const foe of caught) {
    if (foe.hp > 0 && foe.rank === "minion" && game.enemies.includes(foe)) {
      foe.x += by;
    }
  }
}

export function partWays(m: Mirage, out: number): void {
  const rank = tech("za_mir_part");
  if (rank === 0) {
    return;
  }
  const reach = PARTING.reach * (rank > 1 ? PARTING.far : 1);
  const { left, right } = stageBounds();
  let struck = new Set<Enemy>();
  let gone = 0;
  let back = false;
  let beat = 0;
  let turns = 0;
  addObject({
    step(dt) {
      if (m.gone) {
        return false;
      }
      const dir = back ? -out : out;
      const travel = Math.min(PARTING.speed * dt, reach - gone);
      const from = m.x;
      gone += travel;
      m.x = Math.min(right - PARTING.edge, Math.max(left + PARTING.edge, m.x + dir * travel));
      beat -= dt;
      if (beat <= 0) {
        beat = PARTING.beat;
        m.frame = FRAMES[turns % FRAMES.length];
        turns++;
        slashFrom(m, BODY.half, 200, -160, 8);
      }
      cutPassing(m, dir, struck, rank > 1 ? 0 : PARTING.push);
      if (back && rank > 1) {
        bring(struck, m.x - from);
      }
      if (gone < reach) {
        return true;
      }
      const over = back;
      back = true;
      gone = 0;
      struck = new Set();
      return !over;
    },
  });
}
