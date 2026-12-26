import { tech } from "../../../combat";
import type { Landed } from "../../../types/moves";
import { primeCharge } from "./charge";
import { sendWave } from "./wave";

const PRIMED = 3;
const SHOCK = { reach: 110, power: 1.5, breaks: 1, push: 120, launch: -160, size: 15 } as const;

export function headsman(hit: Landed): void {
  const rank = tech("br_headsman");
  if (rank === 0 || hit.move !== "execute" || hit.spec.weight !== "crush") {
    return;
  }
  primeCharge(PRIMED, true);
  if (rank < 2) {
    return;
  }
  const { power, breaks, push, launch, reach, size } = SHOCK;
  for (const face of [-1, 1]) {
    sendWave({
      x: hit.foe.x,
      y: hit.foe.y,
      face,
      reach,
      blow: { power, breaks, push, launch, around: true },
      options: { kind: "heavy", move: "headsman" },
      size,
    });
  }
}
