import { ascended, formRamp } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { BlowAnswer } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { mirages } from "../shared/mirage";
import { chestOf } from "./look";

const PRICE = 3;
const SAFE = 0.6;
const SIZE = 50;

export function bodyDouble(): BlowAnswer {
  const standing = mirages();
  if (!ascended("za_mir_double") || standing.length < PRICE) {
    return null;
  }
  for (const m of standing.slice(0, PRICE)) {
    const [x, y] = chestOf(m);
    vfx({ kind: "book", book: "shards", x, y, ramp: formRamp(), size: SIZE, life: 0.3 });
    m.end();
  }
  hero.inv = Math.max(hero.inv, SAFE);
  sfx.shatter(0.9);
  return { kind: "evade" };
}
