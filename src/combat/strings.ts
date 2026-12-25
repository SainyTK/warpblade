import { LINK_SECONDS } from "../constants/walk";
import { hero } from "../game/state";
import type { Button } from "../types/moves";
import { start } from "./run";

/** the attack and heavy buttons as strings of moves: what each press plays, from how many J came before it */
export interface StringSpec {
  /** J, J, J, J on the floor */
  lights: readonly string[];
  /** K after one J, two J, three J and so on; a shorter list keeps its last */
  enders: readonly string[];
  /** K on its own */
  heavy: string;
  airLights: readonly string[];
  airHeavy: string;
}

const EVADE_BUTTON: Button = "evade";

export const evading = (): boolean => hero.run?.def.button === EVADE_BUTTON;

export function pressLight(spec: StringSpec): boolean {
  if (!hero.ground) {
    const next = spec.airLights[hero.airBlows];
    if (!next || !start(next)) {
      return false;
    }
    hero.airBlows++;
    return true;
  }
  const at = hero.chain < spec.lights.length ? hero.chain : 0;
  if (!start(spec.lights[at])) {
    return false;
  }
  hero.chain = at + 1;
  hero.link = LINK_SECONDS;
  return true;
}

export function pressHeavy(spec: StringSpec): boolean {
  if (!hero.ground) {
    return start(spec.airHeavy);
  }
  const id = hero.chain > 0 ? spec.enders[Math.min(hero.chain, spec.enders.length) - 1] : spec.heavy;
  if (!start(id)) {
    return false;
  }
  endString();
  return true;
}

export function endString(): void {
  hero.chain = 0;
  hero.link = 0;
}

/** the string is lost a moment after its last blow */
export function tickString(dt: number): void {
  if (!hero.chain || hero.run) {
    return;
  }
  hero.link -= dt;
  if (hero.link <= 0) {
    endString();
  }
}
