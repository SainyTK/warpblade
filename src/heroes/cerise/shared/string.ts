import { own, start } from "../../../combat";
import { hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import { beatOf } from "./beat";
import { breakPhrase, growPhrase } from "./common";
import { gainTempo, missBeat, type TempoState } from "./tempo";
import { FLAIL, onBeatId, type ThrustStep } from "./thrusts";

const AIR_THRUSTS = ["air1", "air2"] as const;

function pressAir(): boolean {
  const id = AIR_THRUSTS[hero.airBlows];
  if (!id || !start(id)) {
    return false;
  }
  hero.airBlows++;
  return true;
}

export function pressThrust(steps: readonly ThrustStep[], cap: number): boolean {
  if (!hero.ground) {
    return pressAir();
  }
  const state = own<TempoState>();
  const beat = beatOf(hero.run);
  const step = beat === "late" ? 0 : (state.step + 1) % steps.length;
  const id = beat === "on" ? onBeatId(steps[step]) : beat === "off" ? FLAIL : steps[step].key;
  if (!start(id)) {
    return false;
  }
  state.step = step;
  if (beat === "on") {
    gainTempo(cap);
    growPhrase();
  }
  if (beat === "off") {
    missBeat();
    breakPhrase();
    sfx.tired();
  }
  return true;
}
