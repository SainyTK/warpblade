import { addObject, ascended, formRamp, strikeAround, tech } from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, shake, surfaceBelow } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";
import { volleyPower } from "../shared/fired";
import { emptyRounds } from "../shared/rounds";
import { muzzleAt } from "../shared/shot";
import { applyShell, everyShell, readyShells, type Shell, shellRamp } from "./shells";

const SPOTS = { first: 70, apart: 45, close: 30, count: 3, more: 2 } as const;
const BATTERY = { power: 0.85, last: 2, lastBreaks: 2, first: 38 } as const;
const HIGH = 150;
const FALL = 520;
const FIRST = 0.3;
const EVERY = 0.1;
const SIZE = 5;
const BURST = { radius: 34, power: 2.2, breaks: 1, push: 120, level: 2 } as const;

interface Falling {
  shells: readonly Shell[];
  power: number;
  breaks: number;
}

function burst(x: number, y: number, { shells, power, breaks }: Falling): void {
  const ramp = shellRamp(shells[0]);
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: BURST.radius * 2.2, life: 0.24 });
  vfx({ kind: "ring", x, y, ramp: formRamp(), radius: BURST.radius, life: 0.24, bend: 0.6 });
  const hits = strikeAround(x, y, BURST.radius, { power, breaks, push: BURST.push }, { kind: "skill", move: "mortar" });
  applyShell(
    hits.map((h) => h.foe),
    BURST.level,
    shells,
  );
  shake(0.12, 2);
  sfx.boom();
}

function dropShell(x: number, wait: number, falling: Falling): void {
  let left = wait;
  let y = hero.y - HIGH;
  const floor = surfaceBelow(x, hero.y - 2);
  addObject({
    step(dt) {
      left -= dt;
      if (left > 0) {
        return true;
      }
      y += FALL * dt;
      const box: [number, number, number, number] = [x - SIZE, y - SIZE, x + SIZE, y + SIZE];
      const struck = game.enemies.some((e) => e.hp > 0 && boxHit(box, enemyBox(e)));
      if (struck || y >= floor) {
        burst(x, Math.min(y, floor - 6), falling);
        return false;
      }
      return true;
    },
    views: (): SpriteView[] =>
      left > 0
        ? []
        : [
            {
              sheet: "calder/siege",
              frame: "shell",
              x,
              y,
              face: 1,
              angle: -90,
              layer: "front",
              rim: shellRamp(falling.shells[0])[1],
            },
          ],
  });
}

export const batteryStands = (): boolean => ascended("ca_battery");

function shellsAt(i: number): readonly Shell[] {
  const every = everyShell();
  return tech("ca_si_barrage") > 1 ? [every[i % every.length]] : readyShells();
}

function battery(rounds: number): Falling[] {
  const last = tech("ca_last");
  const high = volleyPower();
  return Array.from({ length: rounds }, (_, i) => {
    const ends = i === rounds - 1 && last > 0;
    return {
      shells: shellsAt(i),
      power: BURST.power * BATTERY.power * high * (ends ? BATTERY.last : 1),
      breaks: BURST.breaks + (ends && last > 1 ? BATTERY.lastBreaks : 0),
    };
  });
}

const barrage = (count: number, from = 0): Falling[] =>
  Array.from({ length: count }, (_, i) => ({
    shells: shellsAt(from + i),
    power: BURST.power,
    breaks: BURST.breaks,
  }));

export function fireMortar(): void {
  muzzleAt(hero.x + hero.face * 6, hero.y - 40, hero.face, -1, 34);
  sfx.layer("boom", 1.6, 0.5);
  const more = tech("ca_si_barrage") > 0 ? SPOTS.more : 0;
  const spent = batteryStands() ? battery(emptyRounds()) : barrage(SPOTS.count);
  const falling = [...spent, ...barrage(more, spent.length)];
  const first = batteryStands() ? BATTERY.first : SPOTS.first;
  const apart = falling.length > SPOTS.count ? SPOTS.close : SPOTS.apart;
  falling.forEach((shell, i) => {
    dropShell(hero.x + hero.face * (first + apart * i), FIRST + EVERY * i, shell);
  });
}
