import { GROUND } from "../../../constants/stage";
import { stageLeft, stageRight } from "../../../game/adventure";
import { eachStanding } from "../../../game/coopHooks";
import { addDevice } from "../../../game/devices";
import { hurtHero } from "../../../game/hurtHero";
import { fxRng, game, hero, lights, particles, progress, rng } from "../../../game/state";
import { boxHit, heroBox, shake, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { DeviceBlow } from "../../../types/device";
import { PK } from "../../../types/particle";
import type { Box } from "../../../types/world";
import { STAR } from "../colors";
import { FALL, type FallenStar } from "./fallenStar";
import { launchStar } from "./flight";

const FIRST = [5, 10, 16] as const;
const AGAIN = [11, 15] as const;
const LATER = 2;
const APART = 90;
const NEAR_HERO = 230;
const EDGE = 70;
const CRYSTAL_CLEAR = 70;
const TRIES = 12;
const IMPACT = { half: 12, tall: 30, bite: 0.12, sparks: 14 } as const;
const BODY = { half: 11, tall: 21 } as const;
const HEAVY = 1.35;

let stars: FallenStar[] = [];

export const fallenStars = (): readonly FallenStar[] => stars;

const boxOf = (star: FallenStar): Box => [star.x - BODY.half, star.y - BODY.tall, star.x + BODY.half, star.y + 2];

const isFree = (x: number, self: FallenStar): boolean =>
  Math.abs(x - stageRight() / 2) > CRYSTAL_CLEAR &&
  stars.every((other) => other === self || other.state === "away" || Math.abs(other.x - x) > APART);

function landingX(self: FallenStar): number | null {
  const left = Math.max(stageLeft() + EDGE, hero.x - NEAR_HERO);
  const right = Math.min(stageRight() - EDGE, hero.x + NEAR_HERO);
  for (let i = 0; i < TRIES; i++) {
    const x = rng.range(left, right);
    if (isFree(x, self)) {
      return x;
    }
  }
  return null;
}

function beginFall(star: FallenStar): void {
  const x = landingX(star);
  if (x === null) {
    star.wait += LATER;
    return;
  }
  Object.assign(star, { state: "falling", t: 0, x, y: surfaceBelow(x, 0) });
  sfx.chime(2);
}

export function sendAway(star: FallenStar): void {
  Object.assign(star, { state: "away", t: 0, wait: rng.range(AGAIN[0], AGAIN[1]) });
}

function struck(star: FallenStar, blow: DeviceBlow): void {
  launchStar(star.x, star.y, blow.face, blow.kind === "light" || blow.kind === "evade" ? 1 : HEAVY);
  sendAway(star);
}

export function resetStars(): void {
  stars = FIRST.map((wait, i) => ({ x: 0, y: GROUND, t: 0, wait, state: "away", seed: i * 2.4 }));
  for (const star of stars) {
    addDevice({
      box: () => boxOf(star),
      ready: () => star.state === "resting",
      struck: (blow) => struck(star, blow),
    });
  }
}

function burstLight(x: number, y: number): void {
  for (let i = 0; i < IMPACT.sparks; i++) {
    particles.spawn(PK.SPARK, x, y - 2, fxRng.range(-130, 130), -fxRng.range(40, 190), fxRng.range(0.25, 0.5), {
      sparks: [STAR[4], STAR[3], STAR[2]],
    });
  }
  lights.add(x, y - 6, 60, STAR[3], 0.8, 0.35);
}

function land(star: FallenStar): void {
  Object.assign(star, { state: "resting", t: 0 });
  burstLight(star.x, star.y);
  shake(0.18, 2.4);
  sfx.boom();
  if (game.mode !== "play") {
    return;
  }
  eachStanding(() => {
    const box = [star.x - IMPACT.half, star.y - IMPACT.tall, star.x + IMPACT.half, star.y] as const;
    if (boxHit(box, heroBox())) {
      hurtHero(progress.stats.hp * IMPACT.bite, star.x);
    }
  });
}

function step(star: FallenStar, dt: number): void {
  star.t += dt;
  if (star.state === "away" && star.t >= star.wait) {
    beginFall(star);
  } else if (star.state === "falling" && star.t >= FALL.warn) {
    land(star);
  }
}

export function updateStars(dt: number): void {
  for (const star of stars) {
    step(star, dt);
  }
}

export function dragStars(toX: number, reach: number, most: number): FallenStar[] {
  const arrived: FallenStar[] = [];
  for (const star of stars) {
    const gap = toX - star.x;
    if (star.state !== "resting" || Math.abs(gap) > reach) {
      continue;
    }
    star.x += Math.sign(gap) * Math.min(Math.abs(gap), most);
    star.y = Math.min(GROUND, star.y + most);
    if (Math.abs(gap) <= most) {
      arrived.push(star);
    }
  }
  return arrived;
}
