import { WAR_BANNER as B } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import { ellipseRing, glow, hairline, place, polygon } from "../../engine/frame";
import { sfx } from "../../services/audio";
import type { RiftEvent } from "../../types/riftEvent";
import { RAMPS, vfx } from "../../vfx";
import { mendCrystalBy } from "../adventure";
import { addDevice } from "../devices";
import { dust } from "../world";
import { plantBanner } from "./moods";
import { eventWon } from "./won";

const POLE = 0x3a2a2a;
const CLOTH = [0x5a1020, 0xb02038, 0xff6a5a] as const;
const RISE = 0.5;

function drawBanner(x: number, t: number, left: number, jolt: number): void {
  const up = Math.min(1, t / RISE);
  const top = GROUND - B.tall * up;
  const sway = Math.sin(t * 3) * 2 + jolt * 4;
  hairline(x - 0.5, GROUND, x - 0.5 + jolt, top, 0x140c14);
  hairline(x, GROUND, x + jolt, top, POLE);
  hairline(x + 0.5, GROUND, x + 0.5 + jolt, top, 0x7a5a4a);
  const tall = 20 * (0.35 + (0.65 * left) / B.blows);
  polygon(
    [
      [x + jolt, top + 1],
      [x + 19 + sway * 0.5, top + 4],
      [x + 16 + sway, top + tall],
      [x + 9 + sway, top + tall - 5],
      [x + 1 + jolt, top + tall + 2],
    ],
    0x1a0810,
  );
  polygon(
    [
      [x + 1 + jolt, top + 2],
      [x + 18 + sway * 0.5, top + 5],
      [x + 15 + sway, top + tall - 1],
      [x + 9 + sway, top + tall - 6],
      [x + 2 + jolt, top + tall + 1],
    ],
    CLOTH[1],
  );
  hairline(x + 2 + jolt, top + 3, x + 17 + sway * 0.5, top + 6, CLOTH[2]);
  hairline(x + 6 + sway * 0.4, top + 8, x + 11 + sway * 0.6, top + 13, CLOTH[2]);
  hairline(x + 11 + sway * 0.6, top + 8, x + 6 + sway * 0.4, top + 13, CLOTH[2]);
  glow(x + 8, top + 8, 20, CLOTH[2], 0.35);
}

export const warBanner: RiftEvent = {
  id: "warbanner",
  name: "A war banner shields its foes. Cut it down",
  begin(stage) {
    const x = Math.round(stage.crystalX + (stage.chance(0.5) ? 1 : -1) * B.away);
    let t = 0;
    let left: number = B.blows;
    let jolt = 0;
    plantBanner(x);
    addDevice({
      box: () => [x - B.half, GROUND - B.tall, x + B.half + 8, GROUND],
      ready: () => left > 0 && t > RISE && t < B.seconds,
      struck({ kind, face }) {
        left -= kind === "light" || kind === "evade" ? 1 : 2;
        jolt = face;
        sfx.block();
        dust(x, GROUND, 3, face);
      },
    });
    return {
      update(dt) {
        t += dt;
        jolt *= Math.exp(-9 * dt);
        if (left > 0 && t < B.seconds) {
          return true;
        }
        plantBanner(null);
        if (left <= 0) {
          mendCrystalBy(B.mend);
          vfx({ kind: "book", book: "burstHeavy", x, y: GROUND - 26, ramp: RAMPS.danger, size: 70, life: 0.26 });
          sfx.shatter(0.8);
          eventWon("The banner falls and the crystal mends");
        }
        return false;
      },
      drawBack() {
        place();
        ellipseRing(x, GROUND, B.reach, 7, CLOTH[2], 0.35 + 0.15 * Math.sin(t * 4));
      },
      draw() {
        place();
        drawBanner(x, t, Math.max(0, left), jolt);
      },
    };
  },
};
