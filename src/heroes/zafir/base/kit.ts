import { refuseCore, tech } from "../../../combat";
import { dervishKit } from "../shared/kit";
import { leaveMirage, lures } from "../shared/mirage";
import { startVault } from "../shared/vault";
import { DERVISH_CORE, DERVISH_HEAVIES, DERVISH_SPINS } from "./moves";

const MIRAGE_SECONDS = 2.5;

function vault(): boolean {
  if (lures().length > 0) {
    refuseCore();
    return true;
  }
  const from = startVault();
  if (!from) {
    return false;
  }
  leaveMirage(from.x, from.y, from.face, MIRAGE_SECONDS * (tech("za_mirage") > 0 ? 2 : 1), { lure: true });
  return true;
}

export const DERVISH = dervishKit({
  moves: { ...DERVISH_SPINS, ...DERVISH_HEAVIES, ...DERVISH_CORE },
  skill: "moon",
  core: vault,
  lit: () => lures().length > 0,
});
