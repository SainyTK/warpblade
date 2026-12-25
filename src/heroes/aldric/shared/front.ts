import { hero } from "../../../game/state";
import type { FoeBlow } from "../../../types/moves";

export const fromFront = (blow: FoeBlow): boolean => Math.sign(blow.fromX - hero.x) !== -hero.face;

export const stoppable = (blow: FoeBlow): boolean => !blow.red || blow.shot;
