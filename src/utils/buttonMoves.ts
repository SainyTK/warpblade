import { BUTTON_NAME } from "../constants/input";
import type { HeroKit } from "../types/kit";
import type { Button, MoveDef } from "../types/moves";

export function buttonMoveName(kit: HeroKit, button: Button): string {
  const moves = Object.values(kit.moves).filter((m: MoveDef) => m.button === button);
  return (moves.find((m) => m.needs !== "air" && !m.lands) ?? moves[0])?.name ?? BUTTON_NAME[button];
}
