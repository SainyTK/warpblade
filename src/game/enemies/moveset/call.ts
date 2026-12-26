import { sfx } from "../../../services/audio";
import type { Enemy, EnemyType } from "../../../types/enemy";
import { clampStageX, summonFoe } from "../../adventure";
import { createRift } from "../../effects/rift";
import { game } from "../../state";
import { kindOf } from "../kinds";

const STAGGER = 0.2;
const XP_SHARE = 0.25;

export interface Call {
  type: EnemyType;
  count: number;
  spread: number;
  most: number;
}

export function callFoes(e: Enemy, { type, count, spread, most }: Call): void {
  const standing = game.enemies.filter((o) => o.type === type && o.hp > 0).length;
  const coming = Math.min(count, Math.max(0, most - standing));
  const { rift } = kindOf(type);
  for (let i = 0; i < coming; i++) {
    const side = i % 2 ? -e.face : e.face;
    const x = clampStageX(e.x + side * spread * (1 + Math.floor(i / 2) * 0.6), 20);
    const y = rift.y();
    game.fx.push(
      createRift(x, rift.riftY(y), rift.height, i * STAGGER, () => game.enemies.push(summonFoe(type, x, y, XP_SHARE))),
    );
  }
  if (coming) {
    sfx.surge();
  }
}
