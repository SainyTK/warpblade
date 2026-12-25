import { GROUND } from "../../../constants/stage";
import { VOID } from "../abyss/colors";
import { drawStalker } from "../abyss/drawStalker";
import { SINK, sunk, updateStalker } from "../abyss/stalker";
import type { EnemyKind } from "./kind";

/** the Void Stalker of the abyss: a lean hound that claws up close and glides under the floor to rise beneath Kael */
export const stalker: EnemyKind = {
  flies: false,
  box: (e) => (sunk(e) ? [e.x - 9, e.y - 5, e.x + 9, e.y] : [e.x - 9, e.y - 20, e.x + 9, e.y]),
  center: (e) => (sunk(e) ? [e.x, e.y - 3] : [e.x, e.y - 11]),
  rest: "walk",
  duel: { role: "fighter", attacks: { wind: "gold", charge: "red" } },
  firstCooldown: () => 1,
  rift: { height: 16, y: () => GROUND, riftY: () => GROUND - 12 },
  update: updateStalker,
  draw: drawStalker,
  artAge: (e) => (e.state === "burrow" ? Math.max(Number.EPSILON, e.st + (e.n !== 0 ? SINK : 0)) : e.st),
  glow: { radius: 16, color: VOID[3], eyeY: -5 },
  orbs: 2,
  heartChance: 0.2,
};
