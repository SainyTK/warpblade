import { PAL, WORLD_COLORS } from "../../../../constants/palette";
import { createFloorRing } from "../../../../game/effects/floorRing";
import { fxRng, game, hero, particles } from "../../../../game/state";
import { dust } from "../../../../game/world";
import { PK } from "../../../../types/particle";
import { SHATTER } from "../../constants/prism";
import { shatterShards } from "./shards";

export function shatterfallImpact(): void {
  shatterShards();
  if (!hero.ground) return;
  const gx = hero.x + hero.face * SHATTER.ahead;
  game.fx.push(createFloorRing(gx, hero.y, 30, PAL.prism, 0.35));
  dust(gx, hero.y, 6, hero.face);
  for (let i = 0; i < 4; i++)
    particles.spawn(
      PK.SHARD,
      gx,
      hero.y - 1,
      hero.face * fxRng.range(20, 100),
      fxRng.range(-160, -60),
      fxRng.range(0.4, 0.8),
      {
        col: WORLD_COLORS.rubble,
        size: fxRng.range(1.5, 2.5),
      },
    );
}
