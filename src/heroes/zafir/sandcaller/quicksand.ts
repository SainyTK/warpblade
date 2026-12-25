import { addObject, formRamp, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game } from "../../../game/state";
import { vfx } from "../../../vfx";
import { makeGreat, storms } from "./storms";

const QUICKSAND = { seconds: 3, radius: 40, hold: 0.25, sink: 30, puffEvery: 0.3 } as const;

function hold(x: number, dt: number): void {
  for (const e of game.enemies) {
    const [cx] = enemyCenter(e);
    if (e.hp <= 0 || e.air || e.rank === "boss" || Math.abs(cx - x) > QUICKSAND.radius) {
      continue;
    }
    e.halt = Math.max(e.halt, QUICKSAND.hold);
    e.x += Math.sign(x - cx) * Math.min(Math.abs(x - cx), QUICKSAND.sink * dt);
  }
}

function deepen(x: number): void {
  if (tech("za_sand_quick") < 2) {
    return;
  }
  const crossing = storms().find((s) => !s.great && Math.abs(s.x - x) < QUICKSAND.radius);
  if (crossing) {
    makeGreat(crossing);
  }
}

export function sinkQuicksand(x: number, y: number): void {
  const ramp = formRamp();
  let left = QUICKSAND.seconds * (tech("za_sand_quick") > 0 ? 2 : 1);
  let puffIn = 0;
  addObject({
    step(dt) {
      left -= dt;
      puffIn -= dt;
      hold(x, dt);
      deepen(x);
      if (puffIn <= 0) {
        puffIn = QUICKSAND.puffEvery;
        vfx({
          kind: "book",
          book: "groundWave",
          x,
          y,
          ramp,
          size: QUICKSAND.radius * 2.2,
          life: 0.36,
          alpha: 0.6,
          layer: "back",
        });
      }
      return left > 0;
    },
  });
}
