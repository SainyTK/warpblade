import { addObject, formRamp, strikeAround, strikeFoe, tech } from "../../../combat";
import { enemyHalfWidth, walks } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { layPatch } from "./hallowed";

const WALL = {
  ahead: 22,
  half: 5,
  height: 64,
  seconds: 6,
  every: 0.5,
  glow: 0.18,
  slip: 2,
  power: 0.5,
  fall: 1.6,
  fallRadius: 44,
  behind: 30,
} as const;

function drawWall(x: number, y: number): void {
  vfx({ kind: "line", x, y, toX: x, toY: y - WALL.height, width: 7, ramp: formRamp(), life: WALL.glow + 0.06 });
}

function holdBack(x: number, side: number): void {
  for (const e of game.enemies) {
    if (e.hp <= 0 || !walks(e)) {
      continue;
    }
    const half = enemyHalfWidth(e);
    const into = side * (e.x - x);
    if (into < half + WALL.half && into > -WALL.slip) {
      e.x = x + side * (half + WALL.half);
      e.vx = Math.max(0, side * e.vx) * side;
    }
  }
}

function sear(x: number, y: number, side: number): void {
  for (const e of game.enemies) {
    if (
      e.hp > 0 &&
      walks(e) &&
      Math.abs(e.x - x) < enemyHalfWidth(e) + WALL.half + 4 &&
      Math.abs(e.y - y) < WALL.height
    ) {
      strikeFoe(
        e,
        { power: WALL.power, push: 70, weight: "light" },
        { kind: "skill", move: "bulwark", fromX: x - side },
      );
    }
  }
}

/** a wall of light ahead: foes on the far side cannot cross it, and the ground behind it is hallowed */
export function plantBulwark(): void {
  const side = hero.face;
  const x = hero.x + side * WALL.ahead;
  const y = hero.y;
  let left = WALL.seconds * (tech("al_lw_wall") > 0 ? 2 : 1);
  let glow = 0;
  let sting = WALL.every;
  layPatch(x - side * WALL.behind, y);
  vfx({ kind: "book", book: "pillar", x, y: y - WALL.height / 2, ramp: formRamp(), size: WALL.height, life: 0.32 });
  shake(0.12, 2);
  sfx.spell("storm");
  addObject({
    step(dt) {
      left -= dt;
      glow -= dt;
      sting -= dt;
      holdBack(x, side);
      if (glow <= 0) {
        glow = WALL.glow;
        drawWall(x, y);
      }
      if (sting <= 0) {
        sting = WALL.every;
        sear(x, y, side);
      }
      if (left > 0) {
        return true;
      }
      if (tech("al_lw_wall") > 1) {
        strikeAround(
          x,
          y - WALL.height / 3,
          WALL.fallRadius,
          { power: WALL.fall, breaks: 2, push: 160 },
          { kind: "skill", move: "bulwark" },
        );
        vfx({ kind: "ring", x, y: y - 20, ramp: formRamp(), radius: WALL.fallRadius, life: 0.3, bend: 0.8 });
      }
      return false;
    },
  });
}
