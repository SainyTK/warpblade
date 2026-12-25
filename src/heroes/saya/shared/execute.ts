import { doAt, finishExecution } from "../../../combat";
import type { MoveDef, MoveRun } from "../../../types/moves";

/** she crouches, flashes past the broken foe, and it falls as the blade clicks home */
export function executeMove(flash: (run: MoveRun) => void, click: (run: MoveRun) => void): MoveDef {
  return {
    name: "Execution",
    button: "heavy",
    kind: "execute",
    time: 0.68,
    cancel: 0.58,
    gravity: 0,
    turns: false,
    through: true,
    always: true,
    frames: [
      { at: 0, frame: "executeA", squash: [0.9, 1.1] },
      { at: 0.14, frame: "stillCut", squash: [1.32, 0.8] },
      { at: 0.2, frame: "executeB", squash: [1.08, 0.95] },
      { at: 0.42, frame: "click", squash: [1.03, 0.98] },
    ],
    motion: [{ at: 0.14, until: 0.2, vx: 820 }],
    cues: [doAt(0.15, flash), doAt(0.44, click), doAt(0.44, finishExecution)],
  };
}
