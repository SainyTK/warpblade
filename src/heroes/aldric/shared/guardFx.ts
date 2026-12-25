import { formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { RAMPS, vfx } from "../../../vfx";

const SHIELD_AHEAD = 12;
const SHIELD_UP = 20;

export function blockFx(): void {
  vfx({
    kind: "sparks",
    x: hero.x + hero.face * SHIELD_AHEAD,
    y: hero.y - SHIELD_UP,
    ramp: formRamp(),
    count: 7,
    angle: 25,
    face: hero.face,
    spread: 70,
    speed: 150,
    gravity: 300,
    life: 0.22,
    length: 4,
  });
  vfx({
    kind: "book",
    book: "burst",
    x: hero.x + hero.face * SHIELD_AHEAD,
    y: hero.y - SHIELD_UP,
    ramp: formRamp(),
    face: hero.face,
    size: 26,
    life: 0.12,
  });
  sfx.block();
}

export function guardBrokenFx(): void {
  vfx({
    kind: "book",
    book: "shards",
    x: hero.x + hero.face * SHIELD_AHEAD,
    y: hero.y - SHIELD_UP,
    ramp: RAMPS.steel,
    face: hero.face,
    size: 40,
    life: 0.3,
  });
  sfx.shatter(1.3);
}
