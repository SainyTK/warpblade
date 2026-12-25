import { PAL } from "../../constants/palette";
import { RIFT_GATE } from "../../constants/riftGate";
import type { Effect } from "../../types/effect";
import type { Enemy } from "../../types/enemy";
import { PK } from "../../types/particle";
import { fxRng, lights, particles } from "../state";

const S = PAL.shadow;
const MOTES = 6;

function pourLight(gate: Enemy): void {
  const y = gate.y - RIFT_GATE.height / 2;
  lights.add(gate.x, y, 44, S[4], 0.6, 0.35);
  for (let i = 0; i < MOTES; i++)
    particles.spawn(
      PK.MOTE,
      gate.x,
      y + fxRng.range(-14, 18),
      gate.face * fxRng.range(20, 110),
      fxRng.range(-40, 30),
      fxRng.range(0.3, 0.6),
      { col: fxRng.pick([S[3], S[4], S[5]]), size: 0.8 },
    );
}

export function createGateArrival(gate: Enemy, delay: number, arrive: () => void): Effect {
  let left = delay + RIFT_GATE.packLead;
  return {
    rift: true,
    update(dt) {
      if (gate.hp <= 0) return false;
      left -= dt;
      if (left <= RIFT_GATE.packLead) gate.n = 1;
      if (left > 0) return true;
      pourLight(gate);
      arrive();
      return false;
    },
    draw() {},
  };
}
