import { steeled, steelFoe } from "../../../combat/duel";
import { GROUND } from "../../../constants/stage";
import { enemyCenter } from "../../../game/enemies/enemy";
import { floorWave, paintedFoe } from "../../../game/enemies/moveset";
import { game } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";
import { EMBER, GOLD_LIGHT } from "../colors";

const RALLY = { reach: 130, most: 3 } as const;
const SHOCK = { speed: 160, reach: 74, tall: 13, half: 6, hit: 8, ramp: EMBER } as const;

const comrades = (e: Enemy): Enemy[] =>
  game.enemies.filter(
    (o) =>
      o !== e &&
      o.hp > 0 &&
      o.rank === "minion" &&
      o.type !== e.type &&
      !o.fodder &&
      !steeled(o) &&
      o.duel.broken <= 0 &&
      Math.abs(o.x - e.x) < RALLY.reach,
  );

const anotherRallies = (e: Enemy): boolean =>
  game.enemies.some((o) => o !== e && o.type === e.type && o.hp > 0 && o.duel.tell === "red");

const mayRally = (e: Enemy): boolean => comrades(e).length > 0 && !anotherRallies(e);

function rally(e: Enemy): void {
  for (const friend of comrades(e).slice(0, RALLY.most)) {
    steelFoe(friend);
    const [x, y] = enemyCenter(friend);
    vfx({ kind: "line", x: e.x, y: e.y - 40, toX: x, toY: y, width: 3, ramp: RAMPS.gold, life: 0.4 });
  }
  floorWave(e, SHOCK, 1, 14);
  floorWave(e, SHOCK, -1, 14);
  vfx({ kind: "ring", x: e.x, y: GROUND - 4, ramp: RAMPS.gold, radius: RALLY.reach * 0.6, life: 0.5, bend: 1 });
  shake(0.2, 2.6);
  sfx.boom();
}

export const bannerbearer = paintedFoe({
  body: { half: 10, tall: 36 },
  role: "guard",
  light: GOLD_LIGHT,
  gait: { style: "march", speed: 26, keep: 38, back: 18 },
  attacks: [
    {
      id: "sweep",
      color: "gold",
      reach: [0, 54],
      wind: 0.64,
      lasts: 0.4,
      rest: 0.9,
      cool: [1.7, 2.6],
      lean: -8,
      pushes: [{ from: 0, to: 0.12, vx: 100 }],
      strikes: [{ from: 0.02, to: 0.18, box: [2, -32, 43, 0], hit: 12 }],
    },
    {
      id: "rally",
      color: "red",
      reach: [0, 96],
      when: mayRally,
      wind: 0.85,
      lasts: 0.5,
      rest: 1,
      cool: [3.5, 5.0],
      strikes: [{ from: 0, to: 0.12, box: [-22, -30, 26, 0], hit: 12 }],
      cues: [{ at: 0, play: rally }],
    },
  ],
  more: { material: "armour" },
});
