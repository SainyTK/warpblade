import { addObject, tech } from "../../../combat";
import { addDecoy, type Decoy, removeDecoy } from "../../../game/decoys";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import { RAMPS, vfx } from "../../../vfx";
import { mark } from "./marks";

const REACH = 90;
const WEAR = 0.6;
const CHEST = 18;

interface Lure {
  x: number;
  y: number;
  life: number;
}

function answer(foe: Enemy): void {
  addObject({
    step() {
      mark(foe, "both");
      return false;
    },
  });
}

export function lureFoes(shadow: Lure): () => void {
  if (tech("ve_lure") === 0) {
    return () => {};
  }
  const decoy: Decoy = {
    get x() {
      return shadow.x;
    },
    get y() {
      return shadow.y;
    },
    reach: REACH,
    struck(_damage, foe) {
      shadow.life -= WEAR;
      vfx({ kind: "book", book: "burst", x: shadow.x, y: shadow.y - CHEST, ramp: RAMPS.dusk, size: 34, life: 0.16 });
      sfx.block();
      if (foe && tech("ve_lure") > 1) {
        answer(foe);
      }
    },
  };
  addDecoy(decoy);
  return () => removeDecoy(decoy);
}
