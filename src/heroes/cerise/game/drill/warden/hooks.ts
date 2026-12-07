import { drillFighter, drillSession } from "../../../../../drill";
import { rememberPerSeat } from "../../../../../game/seatMemory";
import type { DrillHooks, DrillStrikeId, SkillCast, Swing } from "../../../../../types/drill";
import type { Enemy } from "../../../../../types/enemy";
import { THORNS, TIER_BURSTS_FROM } from "../../../constants/warden";
import { bloomPetals } from "../../warden/bloom";
import { burstThorns, drawThorns, lodgeThorns } from "../../warden/thorns";
import { CERISE_DRILL_HOOKS } from "../hooks";

interface WardenMemory {
  struck: Enemy[];
  parrying: boolean;
  swing: Swing | null;
}

const memory: WardenMemory = { struck: [], parrying: false, swing: null };
rememberPerSeat({
  hostOnly: true,
  save: () => ({ ...memory, struck: [...memory.struck] }),
  load: (saved) => {
    Object.assign(memory, saved as WardenMemory);
  },
  fresh: (): WardenMemory => ({ struck: [], parrying: false, swing: null }),
});

function slashed(strike: DrillStrikeId | "warp", landed: boolean): void {
  if (strike === "warp") {
    for (const foe of memory.struck) {
      lodgeThorns(foe, THORNS.warp);
    }
  }
  if (strike === "third") {
    const struck = new Set(memory.struck);
    burstThorns((foe) => struck.has(foe));
  }
  memory.struck.length = 0;
  CERISE_DRILL_HOOKS.slashed?.(strike, landed);
}

function inTier({ tier, x, y, face }: SkillCast, foe: Enemy): boolean {
  const reach = tier.reach * (drillSession()?.modifiers.tierReach ?? 1);
  const delta = foe.x - x;
  const ahead = tier.around ? Math.abs(delta) : delta * face;
  return ahead >= -5 && ahead <= reach && Math.abs(foe.y - y) <= tier.height;
}

function released(cast: SkillCast): void {
  CERISE_DRILL_HOOKS.released?.(cast);
  if (cast.tier.level >= TIER_BURSTS_FROM) {
    burstThorns((foe) => inTier(cast, foe));
  }
}

/** a lunge that starts Keen straight out of the parry pose is a Bloom Riposte: its petals mark the cancel */
function watchRiposte(): void {
  const h = drillFighter();
  if (!h) {
    return;
  }
  const swing = h.swing;
  if (swing && swing !== memory.swing && memory.parrying && swing.kind === "third" && swing.keen) {
    bloomPetals();
  }
  memory.parrying = h.parryAge !== null;
  memory.swing = swing;
}

export const WARDEN_DRILL_HOOKS: DrillHooks = {
  ...CERISE_DRILL_HOOKS,
  swordHit: (foe, infusion) => {
    memory.struck.push(foe);
    CERISE_DRILL_HOOKS.swordHit?.(foe, infusion);
  },
  slashed,
  released,
  tick: (dt) => {
    watchRiposte();
    CERISE_DRILL_HOOKS.tick?.(dt);
  },
  drawOverEffects: () => {
    CERISE_DRILL_HOOKS.drawOverEffects?.();
    drawThorns();
  },
  reset: () => {
    Object.assign(memory, { struck: [], parrying: false, swing: null });
    CERISE_DRILL_HOOKS.reset?.();
  },
};
