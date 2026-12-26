import { PAL } from "../../constants/palette";
import { CRYSTAL_RAIN as R } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import { glow, hairline, place, polygon } from "../../engine/frame";
import { sfx } from "../../services/audio";
import type { RiftEvent } from "../../types/riftEvent";
import { WHITE } from "../../utils/color";
import { clampStageX } from "../adventure";
import { chargeCrystalBy } from "../adventure/surge";
import { hero } from "../state";
import { eventWon } from "./won";

interface Shard {
  x: number;
  y: number;
  vy: number;
  left: number;
}

const FALL = 260;
const FROM = 10;
const CHEST = 16;
const BLINK_FROM = 3;

function drawShard({ x, y, left }: Shard, t: number): void {
  if (left < BLINK_FROM && Math.floor(t * 10) % 2 === 0) {
    return;
  }
  polygon(
    [
      [x, y - 9],
      [x + 4, y - 4],
      [x, y + 1],
      [x - 4, y - 4],
    ],
    0x10203c,
  );
  polygon(
    [
      [x, y - 8],
      [x + 3, y - 4],
      [x, y],
      [x - 3, y - 4],
    ],
    PAL.crystal[3],
  );
  hairline(x - 1, y - 6, x - 1, y - 3, WHITE);
  glow(x, y - 4, 12, PAL.crystal[3], 0.5);
}

export const crystalRain: RiftEvent = {
  id: "crystalrain",
  name: "Crystal rain. Gather it",
  begin(stage) {
    let t = 0;
    let sent = 0;
    let taken = 0;
    let shards: Shard[] = [];
    return {
      update(dt) {
        t += dt;
        while (sent < R.count && t >= sent * R.every) {
          sent++;
          const x = clampStageX(stage.crystalX + stage.range(-R.spread, R.spread), 20);
          shards.push({ x, y: FROM, vy: FALL, left: R.stays });
        }
        for (const shard of shards) {
          shard.y = Math.min(GROUND, shard.y + shard.vy * dt);
          shard.left -= dt;
          const near = Math.abs(hero.x - shard.x) < R.reach && Math.abs(hero.y - CHEST - shard.y) < R.reach * 1.6;
          if (hero.state === "dead" || !near) {
            continue;
          }
          shard.left = 0;
          taken++;
          chargeCrystalBy(R.charge);
          sfx.chime(taken);
          if (taken === R.count) {
            eventWon("Every shard gathered");
          }
        }
        shards = shards.filter((shard) => shard.left > 0);
        return sent < R.count || shards.length > 0;
      },
      draw() {
        place();
        for (const shard of shards) {
          drawShard(shard, t);
        }
      },
    };
  },
};
