import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { isTrue } from "../shared/charge";
import { roarAround } from "../shared/roar";
import { sendWave } from "../shared/wave";

const SHOCK = { ahead: 40, radius: 80, power: 1.4 } as const;
const ROAR = { radius: 74, far: 110, power: 0.8 } as const;
const QUAKE = { reach: 160, power: 1.8 } as const;
const STONES = 10;

/** Earthbreaker meets the floor: a shock that throws the crowd into the air; a True one shakes the screen */
export function earthbreak(run: MoveRun): void {
  const clean = isTrue(run.n);
  const ramp = formRamp();
  const x = hero.x + hero.face * SHOCK.ahead;
  strikeAround(
    x,
    hero.y - 12,
    SHOCK.radius * (clean ? 1.25 : 1),
    { power: SHOCK.power, breaks: 1, launch: -280, push: 90 },
    { kind: "heavy", move: "smash" },
  );
  vfx({ kind: "book", book: "groundWave", x, y: hero.y, ramp, size: clean ? 150 : 110, life: 0.34 });
  vfx({ kind: "book", book: "smash", x, y: hero.y - 8, ramp, size: clean ? 110 : 80, life: 0.3, face: hero.face });
  vfx({
    kind: "sparks",
    x,
    y: hero.y - 4,
    ramp,
    count: clean ? STONES * 2 : STONES,
    angle: 90,
    spread: 120,
    speed: clean ? 260 : 190,
    gravity: 600,
    life: 0.7,
    length: 3,
  });
  dust(x, hero.y, clean ? 16 : 10);
  if (clean) {
    vfx({ kind: "punch", x, y: hero.y - 20, zoom: 0.1, life: 0.4 });
    vfx({ kind: "impactFrame", life: 0.06 });
    vfx({ kind: "ring", x, y: hero.y - 10, ramp, radius: 120, life: 0.42, bend: 1 });
    shake(0.35, 5);
  } else {
    shake(0.22, 3);
  }
  sfx.boom();
}

export function roarBlast(): void {
  roarAround(tech("br_roar") > 0 ? ROAR.far : ROAR.radius, ROAR.power);
}

export function quakeWave(): void {
  sendWave({
    x: hero.x + hero.face * 30,
    y: hero.y,
    face: hero.face,
    reach: QUAKE.reach,
    blow: { power: QUAKE.power, breaks: 1, launch: -240 },
    options: { kind: "skill", move: "quake" },
    size: 16,
  });
}
