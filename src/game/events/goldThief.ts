import { GOLD_THIEF as G } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import type { Enemy } from "../../types/enemy";
import type { RiftEvent } from "../../types/riftEvent";
import { roleHp } from "../../utils/stageArc";
import { NO_STAGE_MODS } from "../../utils/stageMods";
import { createRift } from "../effects/rift";
import { makeFoe } from "../enemies/enemy";
import { kindOf } from "../enemies/kinds";
import { game } from "../state";
import { eventWon, spill } from "./won";

const TYPE = "goldimp";
const EDGE = 60;
const HEIGHT = 12;

export const goldThief: RiftEvent = {
  id: "goldthief",
  name: "A gold thief. Catch it",
  begin(stage) {
    let t = 0;
    let imp: Enemy | null = null;
    let hp = 0;
    const from = stage.chance(0.5) ? EDGE : stage.width - EDGE;
    const { rift } = kindOf(TYPE);
    game.fx.push(
      createRift(from, rift.riftY(GROUND), rift.height, 0, () => {
        const strength = (roleHp("fighter", stage.level, NO_STAGE_MODS) / 6) * G.hits;
        imp = makeFoe(TYPE, from, GROUND, { hp: Math.round(strength), damage: 1, xp: 0 });
        imp.face = from < stage.crystalX ? 1 : -1;
        hp = imp.hp;
        game.enemies.push(imp);
      }),
    );
    return {
      update(dt) {
        t += dt;
        if (!imp) {
          return t < G.seconds;
        }
        if (imp.hp <= 0) {
          spill(imp.x, GROUND - HEIGHT, G.coins);
          eventWon("The gold is back");
          return false;
        }
        if (imp.hp < hp) {
          spill(imp.x, GROUND - HEIGHT, G.perBlow);
          hp = imp.hp;
        }
        if (t < G.seconds) {
          return true;
        }
        const gone = imp;
        game.enemies = game.enemies.filter((e) => e !== gone);
        game.fx.push(createRift(gone.x, rift.riftY(GROUND), rift.height, 0, () => {}));
        return false;
      },
      draw() {},
    };
  },
};
