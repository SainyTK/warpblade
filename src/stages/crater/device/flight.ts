import { breakFoe } from "../../../combat/duel";
import { GROUND } from "../../../constants/stage";
import { stageLeft, stageRight } from "../../../game/adventure";
import { dealDamage } from "../../../game/damage";
import { stageStrike } from "../../../game/devices";
import { enemyBox } from "../../../game/enemies/enemy";
import { fxRng, game, lights, particles, progress } from "../../../game/state";
import { boxHit, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Effect } from "../../../types/effect";
import type { Enemy } from "../../../types/enemy";
import { PK } from "../../../types/particle";
import { STAR } from "../colors";
import { drawFlyingStar } from "./drawStar";
import { closeMouth, openMaw } from "./maw";

const FLIGHT = { speed: 430, reach: 300, half: 13, tall: 26, middle: 11, sink: 260 } as const;
const BLOW = { power: 3.4, breaks: 3, push: 260, launch: -170 } as const;
const BURST = { power: 2.2, breaks: 2, push: 180, launch: -150, half: 34, tall: 44 } as const;
const CHOKE = { power: 5, breaks: 18 } as const;
const SPARKS = 22;

function strikeFoe(e: Enemy, dir: number, share: number, power: number, breaks: number): void {
  dealDamage(e, progress.stats.ad * power * share, {
    source: "Stage",
    fromX: e.x - dir * FLIGHT.half,
    kx: dir * BLOW.push,
    launch: BLOW.launch,
    heavy: true,
  });
  if (e.hp > 0) {
    breakFoe(e, breaks);
  }
}

function burst(x: number, y: number, share: number): void {
  const floor = Math.min(GROUND, y + FLIGHT.middle);
  stageStrike([x - BURST.half, floor - BURST.tall, x + BURST.half, floor + 2], {
    ...BURST,
    power: BURST.power * share,
  });
  for (let i = 0; i < SPARKS; i++) {
    particles.spawn(PK.SPARK, x, y, fxRng.range(-190, 190), -fxRng.range(20, 230), fxRng.range(0.3, 0.6), {
      sparks: [STAR[4], STAR[3], STAR[2]],
    });
  }
  lights.add(x, y, 80, STAR[3], 0.9, 0.4);
  shake(0.2, 2.6);
  sfx.shatter(0.8);
}

export function launchStar(fromX: number, fromY: number, dir: number, share: number): void {
  let x = fromX;
  let y = fromY - FLIGHT.middle;
  let t = 0;
  let gone = 0;
  const met = new Set<Enemy>();
  const strikeAll = (): boolean => {
    const box = [x - FLIGHT.half, y - FLIGHT.tall / 2, x + FLIGHT.half, y + FLIGHT.tall / 2] as const;
    for (const e of game.enemies) {
      if (e.hp <= 0 || met.has(e) || !boxHit(box, enemyBox(e))) {
        continue;
      }
      met.add(e);
      if (openMaw()?.foe === e) {
        closeMouth();
        strikeFoe(e, dir, share, CHOKE.power, CHOKE.breaks);
        return true;
      }
      strikeFoe(e, dir, share, BLOW.power, BLOW.breaks);
      if (e.rank !== "minion") {
        return true;
      }
    }
    return false;
  };
  const effect: Effect = {
    update(dt) {
      t += dt;
      const step = FLIGHT.speed * dt;
      x += dir * step;
      y = Math.min(GROUND - FLIGHT.middle, y + FLIGHT.sink * dt);
      gone += step;
      particles.spawn(PK.EMBER, x - dir * 6, y + fxRng.range(-6, 6), -dir * fxRng.range(20, 70), -10, 0.4, {
        sparks: [STAR[4], STAR[3], STAR[2]],
      });
      const stopped = strikeAll();
      if (!stopped && gone < FLIGHT.reach * share && x > stageLeft() && x < stageRight()) {
        return true;
      }
      burst(x, y, share);
      return false;
    },
    draw: () => drawFlyingStar(x, y, dir, t),
  };
  game.fx.push(effect);
  sfx.lunge();
  sfx.chime(3);
}
