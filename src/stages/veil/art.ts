import { dealDamage } from "../../game/damage";
import { enemyCenter } from "../../game/enemies/enemy";
import { game, progress } from "../../game/state";
import type { ArtDef, ArtLevel } from "../../types/art";
import { levelRow } from "../../utils/levelRow";
import { createLanceArc, drawLanceBolt, drawLanceImpact } from "./artLook";

const CHAIN = { reach: 64, shock: 0.6 } as const;

const LANCE = [
  { shock: 0.75, arcs: 0, arcShare: 0.8 },
  { shock: 0.9, arcs: 0, arcShare: 1.0 },
  { shock: 1.05, arcs: 1, arcShare: 1.2 },
  { shock: 1.2, arcs: 2, arcShare: 1.4 },
  { shock: 1.35, arcs: 3, arcShare: 1.6 },
] as const;

function chain(x: number, y: number, at: number): void {
  const { arcs, arcShare } = levelRow(LANCE, at);
  if (arcs <= 0) return;
  const near = game.enemies
    .filter((e) => e.hp > 0)
    .map((e) => ({ e, at: enemyCenter(e) }))
    .filter(({ at }) => Math.hypot(at[0] - x, at[1] - y) > 6 && Math.hypot(at[0] - x, at[1] - y) < CHAIN.reach)
    .sort((a, b) => Math.hypot(a.at[0] - x, a.at[1] - y) - Math.hypot(b.at[0] - x, b.at[1] - y))
    .slice(0, arcs);
  for (const { e, at } of near) {
    game.fx.push(createLanceArc(x, y, at[0], at[1]));
    dealDamage(e, progress.stats.ap * arcShare, { source: "abilities", fromX: x });
    e.shock = Math.max(e.shock, CHAIN.shock);
  }
}

const level = (at: number, damageTimesAttack: number, radius: number, range: number): ArtLevel => ({
  damageTimesAttack,
  radius,
  range,
  speed: 260,
  delay: 0,
  freeze: 0,
  effects: [
    { label: "shock", value: LANCE[at].shock, unit: "seconds" },
    { label: "arcs", value: LANCE[at].arcs, unit: "count" },
  ],
});

export const riftlance: ArtDef = {
  id: "riftlance",
  name: "Rift Lance",
  text: "A lance of rift lightning that shocks.",
  element: "storm",
  color: 0xc39bff,
  core: 0xfff3a6,
  look: "spark",
  levels: [
    level(0, 4.0, 22, 130),
    level(1, 5.0, 25, 140),
    level(2, 6.4, 28, 150),
    level(3, 8.0, 32, 160),
    level(4, 11.0, 38, 175),
  ],
  status(foe, at) {
    foe.shock = Math.max(foe.shock, levelRow(LANCE, at).shock);
  },
  burst: chain,
  drawBolt: drawLanceBolt,
  drawImpact: drawLanceImpact,
};
