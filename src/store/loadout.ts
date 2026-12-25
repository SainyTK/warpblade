import type { Loadout } from "../types/coop";
import { openSecrets } from "./mastery";
import { loadout } from "./meta";
import { foundTools } from "./unlocks";

export const ownLoadout = (): Loadout => ({
  items: { ...loadout() },
  secrets: openSecrets(),
  tools: foundTools(),
});
