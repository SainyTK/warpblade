import { COIN_GOLD } from "../../constants/palette";
import { BOUNTY as B } from "../../constants/riftEvents";
import { glow, hairline, place } from "../../engine/frame";
import type { Enemy } from "../../types/enemy";
import type { RiftEvent } from "../../types/riftEvent";
import { enemyBox, enemyCenter } from "../enemies/enemy";
import { bringElite, strongFoe } from "./bigMinion";
import { eventWon, leaveChest, spill } from "./won";

function drawCrown(foe: Enemy, share: number, t: number): void {
  const [cx] = enemyCenter(foe);
  const top = enemyBox(foe)[1] - 12 + Math.sin(t * 4);
  for (let row = 0; row < 3; row++) {
    hairline(cx - 5, top + row * 0.5, cx + 5, top + row * 0.5, COIN_GOLD[row + 1]);
  }
  for (const spike of [-5, 0, 5]) {
    hairline(cx + spike, top - 4, cx + spike, top, COIN_GOLD[3]);
  }
  hairline(cx - 8, top + 4, cx - 8 + 16 * share, top + 4, COIN_GOLD[4]);
  glow(cx, top, 12, COIN_GOLD[3], 0.5);
}

export const bounty: RiftEvent = {
  id: "bounty",
  name: "A bounty. Fell the crowned foe in time",
  begin(stage) {
    let t = 0;
    let foe: Enemy | null = null;
    const side = stage.chance(0.5) ? 1 : -1;
    bringElite(strongFoe(), stage.crystalX + side * B.away, B.toughness, (came) => {
      foe = came;
      t = 0;
    });
    return {
      update(dt) {
        t += dt;
        if (!foe || (foe.hp > 0 && t < B.seconds)) {
          return foe !== null || t < B.seconds;
        }
        if (foe.hp <= 0) {
          const [x, y] = enemyCenter(foe);
          leaveChest(x, y);
          spill(x, y, B.coins);
          eventWon("Bounty paid");
        }
        return false;
      },
      draw() {
        if (!foe || foe.hp <= 0) {
          return;
        }
        place();
        drawCrown(foe, 1 - t / B.seconds, t);
      },
    };
  },
};
