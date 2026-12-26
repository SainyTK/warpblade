import { formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import { vfx } from "../../../vfx";
import { PLAIN_TAG } from "../shared/blows";
import { giveMomentum } from "../shared/momentum";
import { burstStorm, insideStorm } from "./storms";
import { STORM_HEIGHT, stormRadius } from "./stormWork";

const BLAST = { wide: 1.7, least: 46, power: 2.2, breaks: 2, push: 150, launch: -260, momentum: 30 } as const;

export function sandblast(): void {
  const rank = tech("za_sand_blast");
  const storm = rank > 0 ? insideStorm(hero.x) : null;
  if (!storm) {
    return;
  }
  const { x } = storm;
  const y = storm.y - STORM_HEIGHT;
  const radius = Math.max(BLAST.least, stormRadius(storm) * BLAST.wide);
  burstStorm(storm);
  strikeAround(
    x,
    y,
    radius,
    {
      power: BLAST.power,
      breaks: BLAST.breaks,
      push: BLAST.push,
      launch: rank > 1 ? BLAST.launch : undefined,
      tag: PLAIN_TAG,
    },
    { kind: "core", move: "sandblast" },
  );
  if (rank > 1) {
    giveMomentum(BLAST.momentum);
  }
  const ramp = formRamp();
  vfx({ kind: "book", book: "shards", x, y, ramp, size: radius * 2, life: 0.28 });
  vfx({ kind: "ring", x, y, ramp, radius, life: 0.28, bend: 0.7 });
  shake(0.18, 2.6);
  sfx.shatter(0.7);
}
