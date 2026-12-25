import { doAt, formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { fxRng, game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { MoveDef } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { plant } from "./roses";

const REACH = { near: 150, far: 210 } as const;
const HIGH = 130;
const DROPS = 9;
const RAIN_AT = 0.22;

function rain(): void {
  const reach = tech("ce_m_overture") > 0 ? REACH.far : REACH.near;
  const count = tech("ce_m_overture") > 1 ? 3 : 2;
  const ramp = formRamp();
  for (let i = 0; i < DROPS; i++) {
    const x = hero.x + hero.face * (12 + (reach * (i + 0.5)) / DROPS);
    vfx({
      kind: "book",
      book: "petals",
      x,
      y: hero.y - fxRng.range(40, 110),
      ramp,
      size: 26,
      life: 0.5,
      vy: 140,
      delay: i * 0.025,
    });
  }
  for (const e of game.enemies) {
    const ahead = (e.x - hero.x) * hero.face;
    const [, cy] = enemyCenter(e);
    if (e.hp <= 0 || ahead < -10 || ahead > reach || hero.y - cy > HIGH) {
      continue;
    }
    plant(e, count);
    strikeFoe(e, { power: 0.5, breaks: 0, weight: "light" }, { kind: "skill", move: "overture" });
  }
  sfx.cast();
}

export const OVERTURE: MoveDef = {
  name: "Overture",
  button: "skill",
  energy: 40,
  time: 0.5,
  cancel: 0.34,
  gravity: 0.2,
  always: true,
  frames: [
    { at: 0, frame: "overtureA", squash: [0.92, 1.08] },
    { at: RAIN_AT - 0.04, frame: "overtureB", squash: [1.1, 0.94] },
  ],
  cues: [doAt(RAIN_AT, rain)],
};
