import { character, game, hero } from "../../../game/state";
import type { SpriteView } from "../../../types/stageView";
import { sheetId } from "../../../utils/forms";

const CHEST = 18;
const RADIUS = 22;
const FLAT = 0.4;
const SPEED = 3.2;
const DEG = 180 / Math.PI;
const SWORDS = ["swordWhite", "swordBlack"] as const;

export function mirrorRing(): SpriteView[] {
  if (hero.run || hero.state === "dead" || hero.state === "hurt") {
    return [];
  }
  return SWORDS.map((frame, i): SpriteView => {
    const turn = game.t * SPEED + i * Math.PI;
    const sin = Math.sin(turn);
    return {
      sheet: sheetId(character, hero.form),
      frame,
      x: hero.x + Math.cos(turn) * RADIUS,
      y: hero.y - CHEST + sin * RADIUS * FLAT,
      face: 1,
      angle: Math.atan2(-Math.cos(turn) * FLAT, -sin) * DEG,
      layer: sin > 0 ? "front" : "back",
    };
  });
}
