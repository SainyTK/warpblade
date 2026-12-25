import { sfx } from "../../../services/audio";
import { BLIGHT } from "../../../stages/blight/colors";
import type { StrikeMatter } from "../../../types/bossFight";
import type { Color, Ramp } from "../../../types/color";
import { grain } from "../../../utils/grain";
import { lightLook, type StrikeLook } from "../../enemies/abyss/strikeLook";
import { drawPillar } from "../../enemies/abyss/voidPillar";
import { drawSpike } from "../../enemies/abyss/voidSpikes";
import { drawRoot } from "../../enemies/day/drawRootSpike";
import { RAIN_FOES } from "../../enemies/rain/colors";
import { drawFlame, drawGout } from "./drawGout";

export interface Standing {
  x: number;
  h: number;
  seed: number;
  /** 0 to 1, how much of its full height it stands at */
  share: number;
  rising: boolean;
  t: number;
}

interface Matter {
  look(light: Color): StrikeLook;
  sound(): void;
  draw(s: Standing, look: StrikeLook): void;
  /** a tall strike of its own, when it does not just stand taller */
  drawTall?(s: Standing, look: StrikeLook): void;
}

const solid =
  (body: Ramp) =>
  (light: Color): StrikeLook => ({
    ramp: [...body, light],
    sparks: [light, ...body.slice(1).reverse()],
    outline: body[0],
  });

const MUD: Ramp = [RAIN_FOES.mudDark, RAIN_FOES.mud, RAIN_FOES.mudLight, RAIN_FOES.globLight, RAIN_FOES.mudRim];
const INK: Ramp = [0x0a0814, 0x16122a, 0x241e44, 0x383064, 0x7a70c8];
const ROT: Ramp = [...BLIGHT.rot];

const gout = (s: Standing, look: StrikeLook): void => drawGout(s.x, s.h, s.seed, look);
const flame = (s: Standing, look: StrikeLook): void => drawFlame(s.x, s.h, s.seed, s.t, look);
const TALL_SPIKE = { from: 30, half: 7.5, lean: 9 } as const;
const spike = (s: Standing, look: StrikeLook): void => {
  const tall = s.h > TALL_SPIKE.from;
  const lean = (grain(s.seed, 2) - 0.5) * (tall ? TALL_SPIKE.lean : 5);
  drawSpike(s.x, s.h, lean, look, tall ? TALL_SPIKE.half : undefined);
};
const pillar = (s: Standing, look: StrikeLook): void => drawPillar(s.x, s.rising ? 1 : s.share, s.t, look);

export const MATTER: Readonly<Record<StrikeMatter, Matter>> = {
  root: {
    look: lightLook,
    sound: () => sfx.boom(),
    draw: (s) => drawRoot(s.x, s.h, s.h > 30 ? 6 : 4.5, (grain(s.seed, 1) - 0.5) * 1.6, s.rising),
  },
  mud: { look: solid(MUD), sound: () => sfx.boom(), draw: gout },
  ink: { look: solid(INK), sound: () => sfx.boom(), draw: gout },
  rot: { look: solid(ROT), sound: () => sfx.boom(), draw: gout },
  ice: { look: lightLook, sound: () => sfx.shatter(), draw: spike },
  rift: { look: lightLook, sound: () => sfx.shatter(), draw: spike },
  void: { look: lightLook, sound: () => sfx.shatter(), draw: spike },
  moonfire: { look: lightLook, sound: () => sfx.boom(), draw: flame },
  storm: { look: lightLook, sound: () => sfx.thunder(), draw: flame },
  bolt: { look: lightLook, sound: () => sfx.thunder(), draw: flame, drawTall: pillar },
};
