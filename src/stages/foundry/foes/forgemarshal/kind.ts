import { GUARD } from "../../../../constants/combat";
import { GROUND } from "../../../../constants/stage";
import type { EnemyKind } from "../../../../game/enemies/kinds/kind";
import { FORGE } from "../../colors";
import { wakeMarshal } from "./anvil";
import { MARSHAL_LOOK, MARSHAL_MOVE } from "./constants";
import { drawForgeMarshal } from "./draw";
import { marching, marshalTakes, steadyMarshal, updateForgeMarshal } from "./moves";

export const forgemarshalKind: EnemyKind = {
  flies: false,
  box: (e) => [e.x - 14, e.y - 40, e.x + 14, e.y],
  center: (e) => [e.x + e.face * 2, e.y - 20],
  rest: "walk",
  duel: {
    role: "guard",
    attacks: {},
    pick: (e) => (e.state !== "wind" ? null : e.n === MARSHAL_MOVE.anvil ? "red" : "gold"),
  },
  firstCooldown: () => 1.4,
  rift: { height: 26, y: () => GROUND, riftY: () => GROUND - 20 },
  update: updateForgeMarshal,
  draw: drawForgeMarshal,
  glow: { radius: MARSHAL_LOOK.glowRadius, color: FORGE.molten[2], eyeY: -16 },
  guardFrom: GUARD.fromWave,
  guarding: marching,
  takes: marshalTakes,
  steady: steadyMarshal,
  afterStun: wakeMarshal,
  holdsSignature: (e) => !marching(e),
  orbs: 4,
  heartChance: 0.3,
};
