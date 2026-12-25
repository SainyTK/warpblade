import { PERFECT } from "../constants/combat";
import { BRAZIERS } from "../constants/stage";
import { scene, updateScenery } from "../scene/scenery";
import { PF, PK } from "../types/particle";
import { actOnShot, claimSurge, isAdventure, updateAdventure } from "./adventure";
import { updateBanners } from "./banners";
import { updateBlazes } from "./blazes";
import { updateChests } from "./build/chests";
import { updateFlow } from "./build/flow";
import { tickVitals } from "./build/vitals";
import { updateCoins } from "./coins";
import { coop, eachHero } from "./coopHooks";
import { updateEnemies } from "./enemies/updateEnemies";
import { celebrateEvolutions } from "./evolve";
import { asFoe, asNoFoe, fxOwner, isFoeFx } from "./foeFx";
import { keptPresses } from "./hero/keptPresses";
import { updateHero } from "./hero/updateHero";
import { updateHitCount } from "./hitCount";
import { agePresses } from "./input";
import { updateDanger } from "./lowHealth";
import { updateNumbers } from "./numbers";
import { updatePickups } from "./pickups";
import { updateResonance } from "./resonance";
import { updateShards } from "./shards";
import { updateSkills } from "./skills/runtime";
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
    return asFoe(() => actOnShot(by, () => f.update(dt)), by);
  });
  game.fx = kept.concat(game.fx);
}

/** afterimages fade */
function ageGhosts(dt: number): void {
  for (const g of game.ghosts) g.life -= dt;
  game.ghosts = game.ghosts.filter((g) => g.life > 0);
}

/** one simulation step */
export function update(dt: number): void {
  // after a perfect dodge the world crawls while Kael moves at full speed
  const world = game.slow > 0 ? dt * PERFECT.timeScale : dt;
  game.slow = Math.max(0, game.slow - dt);
  game.t += world;
  eachHero(celebrateEvolutions);
  updateScenery(dt);
  eachHero(() => {
    claimSurge();
    updateHero(dt);
  });
  updateDanger(dt);
  eachHero(() => {
    updateFlow(dt);
    updateHitCount(dt);
    tickVitals(dt);
  });
  updateSkills(world);
  updateEnemies(world);
  updateResonance(world);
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
  eachHero(() => ageGhosts(dt));
  updateBlazes(world);
  updateNumbers(dt);
  feedBraziers();
  particles.update(world);
  lights.update(world);
  game.shake = Math.max(0, game.shake - dt);
  game.flash = Math.max(0, game.flash - dt);
  updateBanners(dt);
  eachHero(() => agePresses(keptPresses()));
}
