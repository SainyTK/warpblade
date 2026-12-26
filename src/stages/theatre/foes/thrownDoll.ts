import { GROUND } from "../../../constants/stage";
import { disc, fleck, glow, hairline, place } from "../../../engine/frame";
import { clampStageX } from "../../../game/adventure";
import { eachStanding, heroSlot } from "../../../game/coopHooks";
import { hurtHero } from "../../../game/hurtHero";
import { game, hero } from "../../../game/state";
import { boxHit, dust, heroBox } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { lerp } from "../../../utils/math";
import { STRING } from "../inks";

const DOLL = { ahead: 74, up: 52, seconds: 0.5, arc: 14, spin: 11, half: 6, hit: 13, tail: 16, foot: 6 } as const;
const WOOD = { ink: 0x140c08, dark: 0x8a5a2c, body: 0xd8a45c, lit: 0xffe0a8 } as const;
const LIMBS = [
  [-3, -1, -6.5, -4],
  [3, -1, 6.5, -3],
  [-1.5, 3, -4, 8],
  [1.5, 3, 4.5, 7.5],
] as const;

function drawDoll(x: number, y: number, angle: number): void {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const at = (u: number, v: number): readonly [number, number] => [x + u * cos - v * sin, y + u * sin + v * cos];
  for (const [wide, c] of [
    [1.7, WOOD.ink],
    [0.9, WOOD.body],
  ] as const) {
    for (const [x0, y0, x1, y1] of LIMBS) {
      for (const along of [0, 0.25, 0.5, 0.75, 1]) {
        disc(...at(lerp(x0, x1, along), lerp(y0, y1, along)), wide, c, 1);
      }
    }
    disc(...at(0, 0), 2.6 + wide * 0.7, c, 1);
    disc(...at(0, -5.5), 2.4 + wide * 0.7, c, 1);
  }
  disc(...at(-0.8, -6.2), 1.2, WOOD.lit, 1);
  hairline(...at(-2.4, 1.6), ...at(2.4, 1.6), WOOD.dark);
  fleck(...at(-1, -5), WOOD.ink);
  fleck(...at(1.2, -5), WOOD.ink);
}

export function throwDoll(e: Enemy): void {
  const dir = e.face;
  const from = { x: e.x + dir * DOLL.ahead, y: e.y - DOLL.up };
  const to = { x: clampStageX(hero.x, DOLL.half), y: GROUND - DOLL.foot };
  const damage = DOLL.hit * e.power;
  const met = new Set<number>();
  let t = 0;
  const spot = (u: number): readonly [number, number] => [
    lerp(from.x, to.x, u),
    lerp(from.y, to.y, u * u) - DOLL.arc * 4 * u * (1 - u),
  ];
  game.fx.push({
    update(dt) {
      t += dt;
      const [x, y] = spot(Math.min(1, t / DOLL.seconds));
      eachStanding(() => {
        const box = [x - DOLL.half, y - DOLL.half, x + DOLL.half, y + DOLL.half] as const;
        if (met.has(heroSlot()) || !boxHit(box, heroBox())) {
          return;
        }
        met.add(heroSlot());
        hurtHero(damage, x - dir * DOLL.half);
      });
      if (t < DOLL.seconds) {
        return true;
      }
      dust(x, GROUND, 6);
      sfx.block();
      return false;
    },
    draw() {
      place();
      const u = Math.min(1, t / DOLL.seconds);
      const [x, y] = spot(u);
      for (const strand of [-3, 0, 3]) {
        const [bx, by] = spot(Math.max(0, u - DOLL.tail / 100));
        hairline(x, y - 4, bx + strand, by - 6, STRING[3], (k) => 1 - k);
      }
      drawDoll(x, y, t * DOLL.spin * dir);
      glow(x, y, 14, STRING[2], 0.35);
    },
  });
}
