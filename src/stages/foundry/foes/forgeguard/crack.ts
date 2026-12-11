import { GROUND } from "../../../../constants/stage";
import { fleck, glow, hairline, line, place, px } from "../../../../engine/frame";
import { stageLeft, stageRight } from "../../../../game/adventure";
import { eachStanding, heroSlot } from "../../../../game/coopHooks";
import { hurtHero } from "../../../../game/hurtHero";
import { fxRng, particles } from "../../../../game/state";
import { boxHit, heroBox } from "../../../../game/world";
import type { Effect } from "../../../../types/effect";
import type { Enemy } from "../../../../types/enemy";
import { PK } from "../../../../types/particle";
import { grain } from "../../../../utils/grain";
import { clamp } from "../../../../utils/math";
import { FORGE, FORGE_SPARKS } from "../../colors";

const CRACK = { from: 14, step: 9, segments: 5, beat: 0.06, burst: 0.34, height: 13, half: 4 } as const;

export interface CrackLine {
  x: number;
  dir: number;
  mark: number;
  damage: number;
  from?: number;
  segments?: number;
  followsStrike?: boolean;
  glaring?: boolean;
}

const segmentX = (c: CrackLine, i: number): number => c.x + c.dir * ((c.from ?? CRACK.from) + i * CRACK.step);

const segmentCount = (c: CrackLine): number => c.segments ?? CRACK.segments;

function jet(age: number): number {
  if (age < 0 || age > CRACK.burst) return 0;
  const rise = clamp(age / 0.06);
  const fall = clamp((CRACK.burst - age) / 0.14);
  return CRACK.height * Math.min(rise, fall);
}

function warning(c: CrackLine, k: number, t: number): void {
  for (let i = 0; i < segmentCount(c); i++) {
    const x = segmentX(c, i);
    const reach = 2 + k * 2.5;
    const jag = (grain(i, c.x) - 0.5) * 1.6;
    line(x - reach, GROUND, x + reach, GROUND + jag * 0.5, k > 0.75 ? FORGE.molten[3] : FORGE.molten[1], 0.4 + k * 0.6);
    if (k > 0.5 && Math.sin(t * 30 + i) > 0) fleck(x + jag, GROUND - 1, FORGE.molten[4], k);
  }
}

function glare(c: CrackLine, k: number, t: number): void {
  for (let i = 0; i < segmentCount(c); i++) {
    const x = segmentX(c, i);
    const jag = (grain(i, c.x) - 0.5) * 1.6;
    const reach = 4 + k * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 14 - i * 0.8);
    hairline(x - reach + 1, GROUND - 2, x + reach - 1, GROUND - 2 + jag * 0.5, FORGE.molten[3]);
    hairline(x - reach, GROUND - 1, x + reach, GROUND - 1 + jag * 0.5, k > 0.75 ? FORGE.molten[4] : FORGE.molten[3]);
    hairline(x - reach + 1, GROUND, x + reach - 1, GROUND, FORGE.molten[2]);
    fleck(x + jag, GROUND - 2, FORGE.molten[5], 0.4 + 0.6 * pulse * k);
    glow(x, GROUND - 1, 10, FORGE.molten[3], 0.22 + 0.38 * k * pulse);
  }
}

function drawJet(x: number, h: number, age: number): void {
  const w = 1 + h / CRACK.height;
  for (let y = 0; y < h; y += 0.5) {
    const u = y / h;
    const sway = Math.sin(age * 40 + y * 0.6 + x) * 0.6 * u;
    const c = u < 0.25 ? FORGE.molten[5] : u < 0.55 ? FORGE.molten[4] : u < 0.8 ? FORGE.molten[3] : FORGE.molten[2];
    hairline(x - w * (1 - u) + sway, GROUND - y, x + w * (1 - u) + sway, GROUND - y, c);
  }
  px(x - 1, GROUND - 0.5, FORGE.molten[3]);
  glow(x, GROUND - h / 2, 10, FORGE.molten[2], 0.35);
}

function armed(owner: Enemy, c: CrackLine, t: number): boolean {
  if (c.followsStrike) return owner.state !== "wind";
  return t >= c.mark;
}

function burst(x: number): void {
  for (let k = 0; k < 5; k++)
    particles.spawn(PK.SHARD, x, GROUND - 1, fxRng.range(-50, 50), -fxRng.range(60, 130), fxRng.range(0.3, 0.6), {
      col: fxRng.pick(FORGE.iron),
      size: fxRng.range(1, 2),
    });
  for (let k = 0; k < 4; k++)
    particles.spawn(PK.SPARK, x, GROUND - 2, fxRng.range(-40, 40), -fxRng.range(80, 160), 0.35, {
      sparks: FORGE_SPARKS.molten,
    });
}

export function createForgeCrack(owner: Enemy, c: CrackLine): Effect {
  let t = 0;
  let erupted: number | null = null;
  const struck = new Set<number>();
  const segments = segmentCount(c);
  const span = segments * CRACK.beat + CRACK.burst;
  return {
    update(dt) {
      t += dt;
      if (erupted === null) {
        if (!armed(owner, c, t)) return owner.hp > 0 && owner.state === "wind";
        if (c.followsStrike && (owner.hp <= 0 || owner.state !== "swipe")) return false;
        erupted = c.followsStrike ? t : c.mark;
      }
      const since = t - erupted;
      for (let i = 0; i < segments; i++) {
        const x = segmentX(c, i);
        if (x < stageLeft() + 4 || x > stageRight() - 4) continue;
        const age = since - i * CRACK.beat;
        if (age >= 0 && age - dt < 0) burst(x);
        const h = jet(age);
        if (h < 2) continue;
        eachStanding(() => {
          if (struck.has(heroSlot()) || !boxHit([x - CRACK.half, GROUND - h, x + CRACK.half, GROUND], heroBox()))
            return;
          struck.add(heroSlot());
          hurtHero(c.damage, x - c.dir * 6);
        });
      }
      return since < span;
    },
    draw() {
      place();
      if (erupted === null) {
        if (c.glaring) glare(c, clamp(t / c.mark), t);
        else warning(c, clamp(t / c.mark), t);
        return;
      }
      for (let i = 0; i < segments; i++) {
        const x = segmentX(c, i);
        const age = t - erupted - i * CRACK.beat;
        if (age < 0) continue;
        const cool = clamp((age - CRACK.burst) / 0.3);
        hairline(x - 3, GROUND + 0.5, x + 3, GROUND, cool > 0.5 ? FORGE.crust[2] : FORGE.molten[2]);
        const h = jet(age);
        if (h >= 1) drawJet(x, h, age);
      }
    },
  };
}
