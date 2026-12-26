import { ellipseRing, fleck, glow, place } from "../../../engine/frame";
import { eachHero } from "../../../game/coopHooks";
import { hero } from "../../../game/state";
import { drawFineText } from "../../../scene/numberText";
import { WHITE } from "../../../utils/color";
import { grain } from "../../../utils/grain";
import { LIMELIGHT } from "../inks";
import { type Lamp, lampLit } from "./lamp";

const HERO = { tall: 36, half: 9 } as const;
const RISING = 9;
const LABEL = { up: 50, cell: 2, edge: 0x1a0c04 } as const;
const WORD = "DAMAGE UP";

function shineOnHero(lamp: Lamp, t: number): void {
  if (hero.state === "dead" || !lamp.vantage.covers(hero.x, hero.y)) {
    return;
  }
  place();
  for (let i = 0; i < RISING; i++) {
    const u = (t * (0.9 + grain(i, 3) * 0.6) + grain(i, 5)) % 1;
    const side = Math.sin(t * 5 + i * 2.4) * HERO.half;
    fleck(hero.x + side, hero.y - u * HERO.tall, i % 3 ? LIMELIGHT[3] : WHITE, 1 - u * 0.6);
  }
  ellipseRing(hero.x, hero.y, HERO.half + 2, 2.4, LIMELIGHT[3]);
  glow(hero.x, hero.y - HERO.tall / 2, 26, LIMELIGHT[3], 0.4);
  drawFineText(WORD, hero.x, hero.y - LABEL.up, LIMELIGHT[4], LIMELIGHT[2], LABEL.edge, LABEL.cell);
}

export function drawHeroShine(lamp: Lamp, t: number): void {
  if (lampLit(lamp)) {
    eachHero(() => shineOnHero(lamp, t));
  }
}
