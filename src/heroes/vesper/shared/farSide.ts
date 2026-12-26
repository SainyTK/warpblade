import { tech } from "../../../combat";
import type { Landed } from "../../../types/moves";
import { mark } from "./marks";

export function markBack(hit: Landed): void {
  const ownBlow = hit.kind === "light" || hit.kind === "heavy" || hit.kind === "evade";
  if (ownBlow && hit.behind && tech("ve_back") > 0) {
    mark(hit.foe, "both");
  }
}
