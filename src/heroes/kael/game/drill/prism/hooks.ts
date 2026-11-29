import { drillFighter, drillSession } from "../../../../../drill";
import { rememberPerSeat } from "../../../../../game/seatMemory";
import { game } from "../../../../../game/state";
import type { DrillHooks, DrillStrikeId, SkillCast } from "../../../../../types/drill";
import type { Enemy } from "../../../../../types/enemy";
import { KAEL_ACTION_CLIPS } from "../../../constants/clips";
import { PRISM_DRILL_SHARDS, PRISM_STRIKES } from "../../../constants/drill/prism";
import { drawShatterMotes, SHATTER_MOTES_GONE } from "../../prism/motes";
import { lodgeShard, shatterWhere } from "../../prism/shards";
import { shatterfallImpact } from "../../prism/shatterfall";
import { KAEL_DRILL_HOOKS } from "../hooks";

const struck: Enemy[] = [];
rememberPerSeat({
  hostOnly: true,
  save: () => [...struck],
  load: (saved) => {
    struck.splice(0, struck.length, ...(saved as Enemy[]));
  },
  fresh: () => [],
});

const lodges = (strike: DrillStrikeId | "warp"): boolean =>
  (PRISM_DRILL_SHARDS.lodgedBy as readonly string[]).includes(strike);
const shatters = (strike: DrillStrikeId | "warp"): boolean =>
  (PRISM_DRILL_SHARDS.shatteredBy as readonly string[]).includes(strike);

function slashed(strike: DrillStrikeId | "warp", landed: boolean): void {
  if (lodges(strike)) {
    for (const foe of struck) {
      lodgeShard(foe);
    }
  }
  if (shatters(strike)) {
    shatterfallImpact();
  }
  struck.length = 0;
  KAEL_DRILL_HOOKS.slashed?.(strike, landed);
}

function inTier({ tier, x, y, face }: SkillCast, foe: Enemy): boolean {
  const reach = tier.reach * (drillSession()?.modifiers.tierReach ?? 1);
  const delta = foe.x - x;
  const ahead = tier.around ? Math.abs(delta) : delta * face;
  return ahead >= -5 && ahead <= reach && Math.abs(foe.y - y) <= tier.height;
}

function released(cast: SkillCast): void {
  KAEL_DRILL_HOOKS.released?.(cast);
  if (cast.tier.level >= PRISM_DRILL_SHARDS.tierShattersFrom) {
    shatterWhere((foe) => inTier(cast, foe));
    return;
  }
  for (const foe of game.enemies) {
    if (inTier(cast, foe)) {
      lodgeShard(foe);
    }
  }
}

const SHATTERFALL_PACE = KAEL_ACTION_CLIPS.shatterfall.dur / PRISM_STRIKES.third.duration;

function draw(): void {
  KAEL_DRILL_HOOKS.draw?.();
  const fighter = drillFighter();
  if (fighter?.swing?.kind !== "third") {
    return;
  }
  const clock = fighter.swing.age * SHATTERFALL_PACE;
  if (clock < SHATTER_MOTES_GONE) {
    drawShatterMotes(clock, fighter.face);
  }
}

export const PRISM_DRILL_HOOKS: DrillHooks = {
  ...KAEL_DRILL_HOOKS,
  swordHit: (foe, infusion) => {
    struck.push(foe);
    KAEL_DRILL_HOOKS.swordHit?.(foe, infusion);
  },
  slashed,
  released,
  draw,
  reset: () => {
    struck.length = 0;
    KAEL_DRILL_HOOKS.reset?.();
  },
};
