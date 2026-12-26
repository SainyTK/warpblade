import { GROUND } from "../../../constants/stage";
import { glow, hairline, line, place } from "../../../engine/frame";
import { stageLeft, stageRight } from "../../../game/adventure";
import { game } from "../../../game/state";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { GOLDEN, HUSK } from "../colors";

const BEES = 58;
const LENGTH = 120;
const LEAD = 26;
const LANES = { low: 7, high: 52 } as const;
const DEPTH = { low: 9, high: 22 } as const;
const GATHER = 120;

export type Lane = keyof typeof LANES;

interface RiverRun {
  from: number;
  to: number;
  lane: Lane;
  wind: number;
  seconds: number;
}

function drawBee(x: number, y: number, dir: number, t: number, i: number): void {
  const beat = Math.floor(t * 40 + i) % 2 ? 1 : -1;
  const body = i % 3 ? GOLDEN[3] : GOLDEN[4];
  line(x - dir * 2, y, x + dir * 1.5, y, HUSK[0]);
  line(x - dir * 1.5, y - 0.5, x + dir, y - 0.5, body);
  hairline(x - dir * 0.5, y - 1, x - dir * 0.5, y + 0.5, HUSK[0]);
  hairline(x - dir * 2.5, y, x - dir * 3.5, y, WHITE);
  for (const back of [0, 1]) {
    hairline(x - dir * back, y - 1, x - dir * (back + 1.5), y - 2.5 - beat * 0.8, WHITE, 0.85);
  }
}

export function sendRiver(run: RiverRun): void {
  let t = 0;
  const dir = Math.sign(run.to - run.from) || 1;
  const wall = dir > 0 ? stageLeft() : stageRight();
  const speed = Math.abs(run.to - run.from) / run.seconds;
  const total = run.wind + run.seconds + LENGTH / speed;
  game.fx.push({
    update(dt) {
      t += dt;
      return t < total;
    },
    draw() {
      place();
      const gathered = Math.min(1, t / run.wind);
      const start = Math.abs(run.from - wall) > GATHER ? run.from - dir * GATHER : wall;
      const head =
        t < run.wind
          ? start + (run.from - start) * gathered ** 3 - dir * LEAD * (1 - gathered)
          : run.from + dir * (speed * (t - run.wind) + LEAD * 0.5);
      const spread = DEPTH[run.lane];
      for (let i = 0; i < BEES; i++) {
        const back = grain(i, 3) * LENGTH * (0.4 + 0.6 * gathered);
        const lift = (grain(i, 7) - 0.4) * spread + Math.sin(t * 9 + i * 1.7) * 2;
        drawBee(head - dir * back, GROUND - LANES[run.lane] - lift, dir, t, i);
      }
      glow(head - dir * LENGTH * 0.3, GROUND - LANES[run.lane], 34, GOLDEN[3], 0.35);
    },
  });
}
