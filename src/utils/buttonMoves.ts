import { BUTTON_NAME } from "../constants/input";
import type { HeroKit } from "../types/kit";
import type { Button } from "../types/moves";

export const buttonMoveName = (kit: HeroKit, button: Button): string =>
  Object.values(kit.moves).find((m) => m.button === button)?.name ?? BUTTON_NAME[button];
