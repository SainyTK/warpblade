import { ascended, refuseCore, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { dervishKit } from "../shared/kit";
import { leaveMirage, lures } from "../shared/mirage";
import { startVault } from "../shared/vault";
import { SANDCALLER_MOVES } from "./moves";
import { sinkQuicksand } from "./quicksand";
import { insideStorm, raiseStorm } from "./storms";
import { carryStorms, dropStorms, feedStorms } from "./winds";

const MIRAGE_SECONDS = 2.5;

const sheltered = (): boolean => insideStorm(hero.x) !== null;

function vault(): boolean {
  if (lures().length > 0) {
    refuseCore();
    return true;
  }
  const from = startVault();
  if (!from) {
    return false;
  }
  leaveMirage(from.x, from.y, from.face, MIRAGE_SECONDS * (tech("za_mirage") > 0 ? 2 : 1), {
    frame: "mirage",
    lure: true,
    onEnd: (m) => sinkQuicksand(m.x, m.y),
  });
  return true;
}

export const SANDCALLER = dervishKit({
  moves: SANDCALLER_MOVES,
  skill: "sirocco",
  core: vault,
  steady: sheltered,
  whirlDrain: () => (sheltered() && ascended("za_dunewalker") ? 0 : 1),
  tick: () => feedStorms(hero.run),
  began(run) {
    if (run.id === "fling") {
      raiseStorm(hero.x, hero.y);
    }
    if (run.id === "evade") {
      carryStorms();
    }
  },
  ended(run) {
    if (run.id === "evade") {
      dropStorms();
    }
  },
  lit: sheltered,
});
