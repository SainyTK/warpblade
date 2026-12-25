import type { Game } from "../load.ts";
import type { Actor } from "./cast.ts";

const HERO_X = 120;
const FOE_GAP = 70;
const FLYER_LIFT = 50;
const BIG_HP = 1e7;
const LOWEST_SHARE = 0.08;
const STEP = 1 / 120;

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
type Foe = any;

function profileOf(game: Game, actor: Actor): unknown {
  const stage = game.stages.STAGES[actor.stage ?? ""];
  return actor.fight === "mini" ? game.miniBoss.miniProfile(stage.mini) : game.bossFight.bossProfile(actor.type);
}

/** a clean field with the hero standing still and one foe facing them; a big foe gets its own fight */
export function standFoe(game: Game, actor: Actor): { foe: Foe; onStep: (t: number, share: number) => void } {
  const { state, run, training, enemies, bossFight, stages } = game;
  run.resetRun("");
  training.beginTraining();
  state.game.enemies = [];
  Object.assign(state.hero, { x: HERO_X, face: 1, inv: 0 });
  const flies = game.kinds.kindOf(actor.type).flies;
  const y = flies ? state.hero.y - FLYER_LIFT : state.hero.y;
  const foe = enemies.makeEnemy(actor.type, HERO_X + FOE_GAP, y, 1, 0);
  state.game.enemies.push(foe);
  if (actor.fight === "none") {
    return { foe, onStep: () => {} };
  }
  const stage = stages.STAGES[actor.stage ?? ""];
  const name = actor.fight === "mini" ? stage.mini.name : actor.type;
  const card = { label: "", name, sub: "", tone: "fallen" };
  if (bossFight.openBossFight(profileOf(game, actor), actor.fight, card)) {
    if (actor.fight === "mini") {
      foe.rank = "mini";
    }
    bossFight.bossArrived(foe, name, BIG_HP);
  } else {
    Object.assign(foe, { hp: BIG_HP, max: BIG_HP });
  }
  return {
    foe,
    onStep: (_, share) => {
      bossFight.updateBossFight(STEP);
      foe.hp = Math.min(foe.hp, foe.max * Math.max(LOWEST_SHARE, 1 - share));
    },
  };
}
