import { GROUND, W } from "../../../constants/stage";
import { addDevice } from "../../../game/devices";
import { game } from "../../../game/state";
import type { StageHazard } from "../../../types/campaign";
import type { Point } from "../../../types/world";
import { clamp } from "../../../utils/math";
import { INNER_LEDGE_TOP } from "../layout";
import { drawRack } from "./drawRack";
import { fireRockets } from "./rockets";

const RACK_PLACES: readonly Point[] = [
  { x: 190, y: GROUND },
  { x: 354, y: INNER_LEDGE_TOP },
  { x: 526, y: INNER_LEDGE_TOP },
  { x: 690, y: GROUND },
];
const RACK_REST = 15;
const RACK_BOX = { half: 14, tall: 28 } as const;
const IN_VIEW = 30;

interface Rack {
  at: Point;
  firedAt: number;
}

let racks: Rack[] = [];

const refilled = (rack: Rack): number => clamp((game.t - rack.firedAt) / RACK_REST);

export const lanternDevice: StageHazard = {
  reset() {
    racks = RACK_PLACES.map((at) => ({ at, firedAt: Number.NEGATIVE_INFINITY }));
    for (const rack of racks) {
      const { x, y } = rack.at;
      addDevice({
        box: () => [x - RACK_BOX.half, y - RACK_BOX.tall, x + RACK_BOX.half, y],
        ready: () => refilled(rack) >= 1,
        struck: ({ face }) => {
          rack.firedAt = game.t;
          fireRockets(rack.at, face);
        },
      });
    }
  },
  update() {},
  drawBack(cameraX, t) {
    for (const rack of racks) {
      if (rack.at.x > cameraX - IN_VIEW && rack.at.x < cameraX + W + IN_VIEW) {
        drawRack({ at: rack.at, refilled: refilled(rack), sinceFired: game.t - rack.firedAt }, t);
      }
    }
  },
};
