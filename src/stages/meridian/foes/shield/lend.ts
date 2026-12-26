import { game } from "../../../../game/state";
import { sfx } from "../../../../services/audio";
import type { Enemy } from "../../../../types/enemy";
import { createShieldArc } from "./arc";
import { mayShield, shield, shielded } from "./store";

const LOOK_EVERY = 0.8;

interface Charge {
  held: Enemy | null;
  lookIn: number;
}

const charges = new WeakMap<Enemy, Charge>();

function chargeOf(dynamo: Enemy): Charge {
  const known = charges.get(dynamo);
  if (known) {
    return known;
  }
  const fresh: Charge = { held: null, lookIn: LOOK_EVERY };
  charges.set(dynamo, fresh);
  return fresh;
}

export function lendShield(dynamo: Enemy, dt: number): void {
  const charge = chargeOf(dynamo);
  charge.lookIn -= dt;
  if (charge.lookIn > 0 || (charge.held && shielded(charge.held))) {
    return;
  }
  charge.lookIn = LOOK_EVERY;
  const open = game.enemies.filter((e) => mayShield(e, dynamo));
  if (!open.length) {
    return;
  }
  const next = open.reduce((best, e) => (Math.abs(e.x - dynamo.x) < Math.abs(best.x - dynamo.x) ? e : best));
  charge.held = next;
  shield(next, dynamo);
  sfx.chime(3);
  game.fx.push(createShieldArc(dynamo, next));
}
