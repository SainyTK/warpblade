import { TECHNIQUE_RANKS } from "../../constants/growth";
import { ANVIL as A } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import { glow, hairline, place, polygon, sparkle } from "../../engine/frame";
import { sfx } from "../../services/audio";
import type { RiftEvent } from "../../types/riftEvent";
import { WHITE } from "../../utils/color";
import { RAMPS, vfx } from "../../vfx";
import { cueText } from "../adventure/cueText";
import { addDevice } from "../devices";
import { learnTechnique } from "../progress";
import { game, progress, rng } from "../state";
import { eventWon } from "./won";

const IRON = [0x14141e, 0x34364a, 0x6a7088, 0xb8c0d8] as const;
const HEAT = 0xffb04a;
const NAME_GAP = 10;

const raisable = (): string[] =>
  Object.entries(progress.build.techniques)
    .filter(([, rank]) => rank < TECHNIQUE_RANKS)
    .map(([id]) => id);

function drawAnvil(x: number, t: number, ready: boolean): void {
  const y = GROUND;
  polygon(
    [
      [x - 13, y - 14],
      [x + 15, y - 14],
      [x + 9, y - 8],
      [x + 5, y - 7],
      [x + 7, y],
      [x - 8, y],
      [x - 6, y - 7],
      [x - 11, y - 9],
    ],
    IRON[0],
  );
  polygon(
    [
      [x - 12, y - 13],
      [x + 13, y - 13],
      [x + 8, y - 9],
      [x + 4, y - 8],
      [x + 6, y - 1],
      [x - 7, y - 1],
      [x - 5, y - 8],
      [x - 10, y - 10],
    ],
    IRON[1],
  );
  hairline(x - 12, y - 13, x + 13, y - 13, IRON[3]);
  hairline(x - 10, y - 12, x + 10, y - 12, IRON[2]);
  if (!ready) {
    return;
  }
  const beat = 0.6 + 0.4 * Math.sin(t * 5);
  hairline(x - 5, y - 14, x + 5, y - 14, HEAT, beat);
  sparkle(x + 2, y - 17, 3 * beat, WHITE, HEAT, 0.8);
  glow(x, y - 14, 22, HEAT, 0.5 * beat);
}

export const anvil: RiftEvent = {
  id: "anvil",
  name: `An anvil. Strike it: ${A.price} gold raises a technique`,
  begin(stage) {
    const x = Math.round(stage.crystalX + (stage.chance(0.5) ? 1 : -1) * A.away);
    let t = 0;
    let used = false;
    const ready = (): boolean => !used && game.coins >= A.price && raisable().length > 0;
    addDevice({
      box: () => [x - A.half, GROUND - A.tall, x + A.half, GROUND],
      ready: () => !used && t < A.seconds,
      struck() {
        if (!ready()) {
          sfx.denied();
          cueText(game.coins < A.price ? `${A.price} gold` : "Nothing to raise");
          return;
        }
        used = true;
        game.coins -= A.price;
        learnTechnique(rng.pick(raisable()), TECHNIQUE_RANKS);
        vfx({ kind: "book", book: "burst", x, y: GROUND - 18, ramp: RAMPS.gold, size: 60, life: 0.3 });
        sfx.learn();
        eventWon("A technique rises to rank 2");
      },
    });
    return {
      update(dt) {
        t += dt;
        return !used && t < A.seconds;
      },
      draw() {
        place();
        drawAnvil(x, t, ready());
        glow(x, GROUND - NAME_GAP, 14, HEAT, 0.2);
      },
    };
  },
};
