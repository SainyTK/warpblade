import { formRamp, own, strikeAround } from "../../../combat";
import { character, game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer, FoeBlow } from "../../../types/moves";
import type { SpriteView } from "../../../types/stageView";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";
import { swordMight, swordSize } from "./greatSword";

const CHEST = 17;
const CUT_EVERY = 0.25;
const CUT_POWER = 0.4;
const TURN_SPEED = 7;
const FLAT = 0.42;
const DEG = 180 / Math.PI;

export interface GuardState {
  ringIn: number;
}

export interface Ring {
  swords: number;
  radius: number;
  quick?: number;
  big?: boolean;
}

export const freshGuard = (): GuardState => ({ ringIn: 0 });

const STANCES: ReadonlySet<string> = new Set(["guard", "guardRide"]);

export const guarding = (): boolean => STANCES.has(hero.run?.id ?? "");

export function tickRing(dt: number, ring: Ring): void {
  const state = own<GuardState>();
  state.ringIn -= dt * (ring.quick ?? 1);
  if (state.ringIn > 0 || ring.swords < 1) {
    return;
  }
  state.ringIn = CUT_EVERY;
  strikeAround(
    hero.x,
    hero.y - CHEST,
    ring.radius + 6,
    { power: CUT_POWER * ring.swords * swordMight(), push: 40, weight: "light" },
    { kind: "light", move: "ring" },
  );
}

export function ringMeets(blow: FoeBlow, ring: Ring): BlowAnswer {
  if (ring.swords < 1 || blow.red) {
    return null;
  }
  const side = Math.sign(blow.fromX - hero.x) || hero.face;
  vfx({
    kind: "sparks",
    x: hero.x + side * ring.radius,
    y: hero.y - CHEST,
    ramp: formRamp(),
    count: 8,
    face: side,
    speed: 200,
    life: 0.2,
  });
  if (blow.shot) {
    sfx.block();
    return { kind: "stop" };
  }
  if (blow.foe && (blow.foe.rank === "minion" || ring.big)) {
    return { kind: "counter" };
  }
  return null;
}

export function ringViews(ring: Ring): SpriteView[] {
  return Array.from({ length: ring.swords }, (_, i): SpriteView => {
    const turn = game.t * TURN_SPEED + (i / ring.swords) * Math.PI * 2;
    const sin = Math.sin(turn);
    return {
      sheet: sheetId(character, hero.form),
      frame: "sword",
      x: hero.x + Math.cos(turn) * ring.radius,
      y: hero.y - CHEST + sin * ring.radius * FLAT,
      face: 1,
      scaleX: swordSize(),
      scaleY: swordSize(),
      angle: Math.atan2(-Math.cos(turn) * FLAT, -sin) * DEG,
      layer: sin > 0 ? "front" : "back",
    };
  });
}
