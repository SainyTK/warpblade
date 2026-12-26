import { addObject, formRamp, strike, tech } from "../../../combat";
import { stageBounds } from "../../../game/adventure";
import { enemyCenter } from "../../../game/enemies/enemy";
import { hero } from "../../../game/state";
import type { Enemy } from "../../../types/enemy";
import type { HitSpec, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "./blows";

const FLIGHT = { seconds: 0.4, speed: 250, half: 13, push: 1.5, launch: -130 } as const;
const CRASH = { power: 1.1, push: 90, launch: -110, around: true, tag: PLAIN_TAG } as const;

export const flyFarther = (hit: HitSpec, move: string): HitSpec =>
  move === "fling" && tech("za_crash") > 0
    ? { ...hit, push: (hit.push ?? 0) * FLIGHT.push, launch: hit.launch ?? FLIGHT.launch }
    : hit;

const crashedBy = new WeakMap<MoveRun, Set<Enemy>>();

function crashedIn(run: MoveRun): Set<Enemy> {
  const known = crashedBy.get(run) ?? new Set<Enemy>();
  crashedBy.set(run, known);
  return known;
}

export function flyInto(hit: Landed): void {
  const rank = tech("za_crash");
  const { run } = hero;
  if (!run || hit.move !== "fling" || rank === 0 || hit.foe.rank !== "minion") {
    return;
  }
  const flung = hit.foe;
  const face = Math.sign(flung.x - hero.x) || hero.face;
  const { left, right } = stageBounds();
  const crashed = crashedIn(run);
  let [x, y] = enemyCenter(flung);
  let age = 0;
  addObject({
    step(dt) {
      age += dt;
      if (flung.hp > 0) {
        [x, y] = enemyCenter(flung);
      } else {
        x += face * FLIGHT.speed * dt;
      }
      const hits = strike(
        [x - FLIGHT.half, y - FLIGHT.half, x + FLIGHT.half, y + FLIGHT.half],
        { ...CRASH, breaks: rank > 1 ? 1 : 0 },
        { kind: "heavy", move: "crash", but: new Set([...crashed, flung]), fromX: x - face * FLIGHT.half },
      );
      for (const { foe } of hits) {
        crashed.add(foe);
        vfx({ kind: "book", book: "burst", x: foe.x, y, ramp: formRamp(), size: 28, life: 0.14 });
      }
      return age < FLIGHT.seconds && x > left && x < right;
    },
  });
}
