import { SCRIPT, STRIKE_HEIGHT, STRIKE_LOOK } from "../../../constants/bossScript";
import { GROUND } from "../../../constants/stage";
import type { StrikeShape } from "../../../types/bossFight";
import type { Effect } from "../../../types/effect";
import { PK } from "../../../types/particle";
import type { Box } from "../../../types/world";
import { eachStanding, heroSlot } from "../../coopHooks";
import { lightLook } from "../../enemies/abyss/strikeLook";
import { hurtHero } from "../../hurtHero";
import { fxRng, hero, lights, particles } from "../../state";
import { boxHit, heroBox, shake } from "../../world";
import type { Column, StrikeCast } from "./cast";
import { drawEruption } from "./drawEruption";
import { drawWarningBack, drawWarningFront } from "./drawWarning";
import { MATTER } from "./matter";

const COLUMN_LIFE = STRIKE_LOOK.rise + STRIKE_LOOK.stand + STRIKE_LOOK.sink;

function columnBox({ x }: Column, shape: StrikeShape): Box {
  const half = SCRIPT.column / 2;
  if (shape === "high") return [x - half, GROUND - STRIKE_HEIGHT.highTop, x + half, GROUND - STRIKE_HEIGHT.high];
  return [x - half, GROUND - (shape === "low" ? STRIKE_HEIGHT.low : GROUND), x + half, GROUND];
}

function strikeHeroes(cast: StrikeCast, column: Column, shape: StrikeShape): void {
  eachStanding(() => {
    if (cast.met.has(heroSlot()) || !boxHit(columnBox(column, shape), heroBox())) return;
    cast.met.add(heroSlot());
    const before = hero.hp;
    hurtHero(cast.damage, column.x);
    if (hero.hp < before) cast.caught = true;
  });
}

function erupt(cast: StrikeCast, column: Column, shape: StrikeShape): void {
  const { sparks } = MATTER[cast.matter].look(cast.light);
  const y = shape === "high" ? GROUND - STRIKE_HEIGHT.high : GROUND - 2;
  for (let i = 0; i < 3; i++)
    particles.spawn(
      PK.SPARK,
      column.x + fxRng.range(-5, 5),
      y,
      fxRng.range(-50, 50),
      -fxRng.range(50, shape === "tall" ? 190 : 110),
      fxRng.range(0.25, 0.45),
      { sparks },
    );
}

export function createStrike(cast: StrikeCast): Effect {
  const light = lightLook(cast.light);
  let sounded = false;
  return {
    update(dt) {
      if (cast.dropped) return false;
      const before = cast.t;
      cast.t += dt;
      for (const { zone, columns } of cast.zones)
        for (const column of columns) {
          if (before < column.at && cast.t >= column.at) erupt(cast, column, zone.shape);
          if (cast.t >= column.at && cast.t < column.at + SCRIPT.hitLive) strikeHeroes(cast, column, zone.shape);
        }
      if (!sounded && cast.t >= cast.wind) {
        sounded = true;
        MATTER[cast.matter].sound();
        shake(0.2, 2.5);
        for (const { zone } of cast.zones)
          lights.add((zone.from + zone.to) / 2, GROUND - 10, 44, cast.light, 0.6, 0.25);
      }
      return cast.t < cast.ends + COLUMN_LIFE;
    },
    drawBack() {
      for (const { zone, columns } of cast.zones) drawWarningBack(cast, zone, columns, light);
    },
    draw() {
      for (const { zone, columns } of cast.zones) {
        drawWarningFront(cast, zone, columns, light);
        for (const column of columns) drawEruption(cast, column, zone.shape);
      }
    },
  };
}
