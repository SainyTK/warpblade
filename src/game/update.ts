import { updateHero } from "../combat";
import { WORLD_SLOW } from "../constants/duel";
import { BRAZIERS } from "../constants/stage";
import { scene, updateScenery } from "../scene/scenery";
import { PF, PK } from "../types/particle";
import { actOnShot, claimSurge, isAdventure, updateAdventure } from "./adventure";
import { updateBanners } from "./banners";
import { updateBlazes } from "./blazes";
import { updateChests } from "./chests";
import { updateCoins } from "./coins";
import { coop, eachHero } from "./coopHooks";
import { updateEnemies } from "./enemies/updateEnemies";
import { asFoe, asNoFoe, fxOwner, fxTell, isFoeFx } from "./foeFx";
import { updateHitCount } from "./hitCount";
import { agePresses } from "./input";
import { updateDanger } from "./lowHealth";
import { updateNumbers } from "./numbers";
import { updatePickups } from "./pickups";
import { updateShards } from "./shards";
import { fxRng, game, lights, particles } from "./state";
import { isTraining, updateTraining } from "./training";
import { updateWaves } from "./waves";
import { updateXpOrbs } from "./xpOrbs";

function feedBraziers(): void {
  if (isAdventure()) return;
  const heat = scene().def.braziers;
  if (heat <= 0) return;
  for (const b of BRAZIERS) {
    if (fxRng.chance(0.6 * heat))
      particles.spawn(
        PK.FIRE,
        b.x + fxRng.range(-2, 2),
        b.y - 7,
        fxRng.range(-4, 4),
        -fxRng.range(8, 20),
        fxRng.range(0.2, 0.45),
        {
          col: 0,
          size: fxRng.range(1, 1.9),
          flag: fxRng.chance(0.12) ? PF.SMOKES : 0,
        },
      );
    if (fxRng.chance(0.03))
      particles.spawn(PK.EMBER, b.x, b.y - 10, fxRng.range(-10, 10), -fxRng.range(20, 40), fxRng.range(0.8, 1.6));
  }
}

/** the scene alone, with no one in it moving: braziers burn and the light flickers behind the start menu */
export function updateAmbience(dt: number): void {
  game.t += dt;
  updateScenery(dt);
  feedBraziers();
  particles.update(dt);
  lights.update(dt);
}

/** run every effect; effects spawned during the pass (a flask's floor ring, an ember from a brazier) join the list after it */
function updateEffects(dt: number): void {
  const running = game.fx;
  game.fx = [];
  const room = coop();
  const kept = running.filter((f) => {
    room?.owner(f);
    if (!isFoeFx(f)) return asNoFoe(() => f.update(dt));
    const by = fxOwner(f);
    return asFoe(() => actOnShot(by, () => f.update(dt)), by, fxTell(f));
  });
  game.fx = kept.concat(game.fx);
}

/** one simulation step */
export function update(dt: number): void {
  // after a perfect dodge the world crawls while Kael moves at full speed
  const world = game.slow > 0 ? dt * WORLD_SLOW : dt;
  game.slow = Math.max(0, game.slow - dt);
  game.t += world;
  updateScenery(dt);
  eachHero(() => {
    claimSurge();
    updateHero(dt);
  });
  updateDanger(dt);
  eachHero(() => {
    updateHitCount(dt);
  });
  updateEnemies(world);
  updatePickups(dt);
  updateChests(dt);
  updateCoins(dt);
  updateXpOrbs(dt);
  updateShards(dt);
  coop()?.anyStanding();
  if (isAdventure()) {
    updateAdventure(dt);
  } else if (isTraining()) {
    updateTraining();
  } else {
    updateWaves(dt);
  }
  updateEffects(world);
  updateBlazes(world);
  updateNumbers(dt);
  feedBraziers();
  particles.update(world);
  lights.update(world);
  game.shake = Math.max(0, game.shake - dt);
  game.flash = Math.max(0, game.flash - dt);
  updateBanners(dt);
  eachHero(() => agePresses());
}
