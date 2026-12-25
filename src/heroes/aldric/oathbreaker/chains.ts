import { formRamp, strikeFoe, tech } from "../../../combat";
import { enemyCenter, walks } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { gainWrath } from "./wrath";

const CHAINS = { reach: 150, far: 1.5, wrath: 5, pull: 16, power: 0.8, stun: 0.5, lowered: 26, yank: 0.8 } as const;
const HAND = 20;

/** Chains of Oath: every foe near is dragged to the hero, flyers down out of the air */
export function castChains(): void {
  const reach = CHAINS.reach * (tech("al_ob_chains") > 0 ? CHAINS.far : 1);
  const foes = game.enemies.filter((e) => e.hp > 0 && Math.abs(e.x - hero.x) < reach);
  const ramp = formRamp();
  for (const e of foes) {
    const [cx, cy] = enemyCenter(e);
    vfx({ kind: "line", x: hero.x + hero.face * 8, y: hero.y - HAND, toX: cx, toY: cy, width: 3, ramp, life: 0.24 });
    if (!walks(e)) {
      e.y += (hero.y - CHAINS.lowered - e.y) * CHAINS.yank;
    }
    strikeFoe(
      e,
      { power: CHAINS.power, breaks: tech("al_ob_chains") > 1 ? 2 : 1, pull: CHAINS.pull, stun: CHAINS.stun },
      { kind: "skill", move: "chains" },
    );
  }
  gainWrath(CHAINS.wrath * foes.length);
  sfx.spell("void");
}
