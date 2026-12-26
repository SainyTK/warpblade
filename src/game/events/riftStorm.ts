import { RIFT_STORM as S } from "../../constants/riftEvents";
import { GROUND } from "../../constants/stage";
import { ellipseRing, glow, hairline, place } from "../../engine/frame";
import { sfx } from "../../services/audio";
import type { RiftEvent } from "../../types/riftEvent";
import { WHITE } from "../../utils/color";
import { grain } from "../../utils/grain";
import { bandDamage } from "../../utils/stageArc";
import { NO_STAGE_MODS } from "../../utils/stageMods";
import { RAMPS, vfx } from "../../vfx";
import { clampStageX } from "../adventure";
import { stageStrike } from "../devices";
import { hurtHero } from "../hurtHero";
import { hero } from "../state";
import { boxHit, heroBox } from "../world";
import { eventWon } from "./won";

interface Bolt {
  x: number;
  t: number;
  struck: boolean;
  met: boolean;
}

const EDGE = 0xff4a5a;
const GONE = 0.26;

function drawBolt({ x, t }: Bolt): void {
  if (t < S.warn) {
    const k = t / S.warn;
    const c = k > 0.75 && Math.floor(t * 22) % 2 ? WHITE : EDGE;
    ellipseRing(x, GROUND, S.half * (1.6 - 0.6 * k), 4, c, 0.5 + 0.5 * k);
    hairline(x - S.half, GROUND, x + S.half, GROUND, c, k);
    hairline(x, 0, x, GROUND, EDGE, (u) => (Math.sin(u * 70 - t * 30) > 0.3 ? 0.5 * k : 0));
    return;
  }
  const k = 1 - (t - S.warn) / GONE;
  let px = x;
  for (let i = 1; i <= 9; i++) {
    const nx = x + (grain(i, Math.floor(x)) - 0.5) * 16 * (i < 9 ? 1 : 0);
    const y0 = (GROUND * (i - 1)) / 9;
    const y1 = (GROUND * i) / 9;
    for (const o of [-1, 0, 1]) {
      hairline(px + o, y0, nx + o, y1, o ? 0xffb0c0 : WHITE, k);
    }
    px = nx;
  }
  glow(x, GROUND - 6, 40, EDGE, 0.7 * k);
}

export const riftStorm: RiftEvent = {
  id: "riftstorm",
  name: "Rift storm. Watch the floor",
  begin(stage) {
    let t = 0;
    let next = 0;
    let bolts: Bolt[] = [];
    const strike = (bolt: Bolt): void => {
      bolt.struck = true;
      stageStrike([bolt.x - S.half, 0, bolt.x + S.half, GROUND], S.strike, bolt.x);
      vfx({ kind: "book", book: "lightning", x: bolt.x, y: GROUND - 40, ramp: RAMPS.danger, size: 90, life: 0.2 });
      sfx.thunder();
    };
    return {
      update(dt) {
        t += dt;
        next -= dt;
        if (next <= 0 && t < S.seconds) {
          next = S.every;
          const at = stage.chance(0.45) ? hero.x : stage.crystalX + stage.range(-S.spread, S.spread);
          bolts.push({ x: clampStageX(at, 16), t: 0, struck: false, met: false });
        }
        for (const bolt of bolts) {
          bolt.t += dt;
          if (!bolt.struck && bolt.t >= S.warn) {
            strike(bolt);
          }
          const live = bolt.t >= S.warn && bolt.t < S.warn + S.live;
          if (live && !bolt.met && boxHit([bolt.x - S.half, 0, bolt.x + S.half, GROUND], heroBox())) {
            bolt.met = true;
            hurtHero(S.hit * bandDamage(stage.level, NO_STAGE_MODS), bolt.x);
          }
        }
        bolts = bolts.filter((bolt) => bolt.t < S.warn + GONE);
        if (t < S.seconds || bolts.length) {
          return true;
        }
        eventWon("The storm passes");
        return false;
      },
      draw() {
        place();
        for (const bolt of bolts) {
          drawBolt(bolt);
        }
      },
    };
  },
};
