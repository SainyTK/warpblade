import { own, strikeFoe, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { sfx } from "../../../services/audio";
import type { FoeBlow } from "../../../types/moves";
import { PLAIN_TAG } from "../shared/blows";
import { mirages } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { later } from "./later";
import { chestOf, drawCut } from "./look";
import type { SwapState } from "./swap";

const STEAL = { power: 1.4, push: 10, gap: 0.05 } as const;

export function stealStep(blow: FoeBlow): void {
  const rank = tech("za_mir_stolen");
  const { foe } = blow;
  if (rank === 0 || !foe || own<SwapState>().swapLeft <= 0) {
    return;
  }
  const power = STEAL.power * momentumPower();
  mirages().forEach((m, i) => {
    later(STEAL.gap * (i + 1), () => {
      if (foe.hp <= 0 || m.gone) {
        return;
      }
      m.frame = "kickB";
      m.face = Math.sign(foe.x - m.x) || m.face;
      drawCut(chestOf(m), enemyCenter(foe), 5);
      strikeFoe(
        foe,
        { power, breaks: rank > 1 ? 1 : 0, push: STEAL.push, tag: PLAIN_TAG },
        { kind: "core", move: "stolen", fromX: m.x },
      );
      sfx.swing(1.6);
    });
  });
}
