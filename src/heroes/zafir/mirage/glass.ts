import { formRamp, strikeAround, tech } from "../../../combat";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "../shared/blows";
import type { Mirage } from "../shared/mirage";

const CHEST = 18;
const GLASS = { radius: 34, power: 0.7, breaks: 0.5, push: 60, size: 46 } as const;

function shards(m: Mirage): void {
  const y = m.y - CHEST;
  const { radius, power, breaks, push, size } = GLASS;
  strikeAround(m.x, y, radius, { power, breaks, push, tag: PLAIN_TAG }, { kind: "core", move: "glass" });
  vfx({ kind: "book", book: "shards", x: m.x, y, ramp: formRamp(), size, life: 0.26 });
  sfx.shatter(1.3);
}

export function runOut(m: Mirage): void {
  if (m.left <= 0 && tech("za_mir_glass") > 0) {
    shards(m);
  }
}

export function endWithBlow(m: Mirage): void {
  if (!m.gone && tech("za_mir_glass") > 1) {
    shards(m);
  }
  m.end();
}
