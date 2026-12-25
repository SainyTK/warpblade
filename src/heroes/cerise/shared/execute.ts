import { bookAt, doAt, dustAt, finishExecution, ghostAt } from "../../../combat";
import type { MoveDef } from "../../../types/moves";

export const EXECUTE: MoveDef = {
  name: "Execution",
  button: "heavy",
  kind: "execute",
  time: 0.62,
  cancel: 0.5,
  gravity: 0,
  turns: false,
  always: true,
  through: true,
  frames: [
    { at: 0, frame: "executeA", squash: [0.92, 1.1] },
    { at: 0.25, frame: "executeB", squash: [1.32, 0.8] },
  ],
  motion: [{ at: 0.2, until: 0.3, vx: 260, settle: true }],
  cues: [
    ...ghostAt(0.22, 0.26),
    bookAt(0.27, { book: "thrust", ahead: 30, up: 18, size: 84, stretch: 2, life: 0.18 }),
    doAt(0.3, finishExecution),
    dustAt(0.3, 8, 10),
  ],
};
