import { downHeld, heldDirection, type StringSpec, start } from "../../../combat";
import { callable, plantedSwords } from "./swords";

export interface Sends {
  ground: string;
  air: string;
  presses: number;
}

export function lightString(sends: Sends, held: number): StringSpec {
  const armed = held > 0;
  const ground = downHeld() ? "plant" : sends.ground;
  return {
    lights: armed ? Array.from({ length: sends.presses }, () => ground) : ["palm1", "palm2"],
    enders: [callable().length ? "recall" : "palmBurst"],
    heavy: "palmBurst",
    airLights: armed ? Array.from({ length: sends.presses }, () => sends.air) : ["airPalm", "airPalm"],
    airHeavy: "airSweep",
  };
}

export function heavyString(sends: Sends, held: number): StringSpec {
  const out = callable().length > 0;
  const ground = out ? "recall" : held > 0 ? "sweep" : "palmBurst";
  return { ...lightString(sends, held), enders: [ground], heavy: ground, airHeavy: out ? "recallAir" : "airSweep" };
}

export function leapPlanted(): boolean {
  if (!plantedSwords().length) {
    return false;
  }
  const dir = heldDirection();
  return start(dir === 0 ? "leapDown" : "leap", { n: dir });
}
