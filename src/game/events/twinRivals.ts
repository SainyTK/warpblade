import { TWIN_RIVALS } from "../../constants/riftEvents";
import type { Enemy } from "../../types/enemy";
import type { RiftEvent } from "../../types/riftEvent";
import { bringElite, strongFoe } from "./bigMinion";
import { eventWon, leaveChest } from "./won";

const GIVE_UP = 60;

export const twinRivals: RiftEvent = {
  id: "twinrivals",
  name: "Twin rivals. One waits on each side",
  begin(stage) {
    let t = 0;
    const foes: Enemy[] = [];
    for (const side of [-1, 1]) {
      bringElite(strongFoe(), stage.crystalX + side * TWIN_RIVALS.away, 1, (foe) => foes.push(foe));
    }
    return {
      update(dt) {
        t += dt;
        if (foes.length < 2 || foes.some((foe) => foe.hp > 0)) {
          return t < GIVE_UP;
        }
        const [last] = foes;
        leaveChest(last.x, last.y);
        eventWon("Both rivals fall");
        return false;
      },
      draw() {},
    };
  },
};
