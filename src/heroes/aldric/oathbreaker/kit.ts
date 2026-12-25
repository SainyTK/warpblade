import { ascended, evade, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero, progress } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { type CallState, freshCall, tickCall } from "../shared/call";
import { plungeLands } from "../shared/plunge";
import { landedShared, shapeShared } from "../shared/techniques";
import { type BearState, bearing, bearPace, freshBear, meetBear, startBearing, tickBear } from "./bear";
import { OATHBREAKER_MOVES } from "./moves";
import { savagePower, savageReach } from "./savage";
import {
  freshWrath,
  gainWrath,
  spendAllWrath,
  takeWrath,
  tickWrath,
  WRATH,
  type WrathState,
  wrathGauge,
  wrathHeld,
} from "./wrath";

type OathbreakerState = WrathState & BearState & CallState;

const CALL = { reach: 110, around: true } as const;

const THREE: StringSpec = {
  lights: ["cut1", "cut2", "cut3"],
  enders: ["cleave"],
  heavy: "cleave",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const FOUR: StringSpec = { ...THREE, lights: ["cut1", "cut2", "cut3", "cut4"] };

const CUTS: ReadonlySet<string> = new Set(["cut1", "cut2", "cut3", "cut4", "cleave", "air1", "air2"]);
const RUSHES: ReadonlySet<string> = new Set(["rush", "rushLong"]);
const QUAKE = { holdFrom: 0.1, least: 15, kept: 0.5 } as const;
const RUSH_TAKEN = 0.5;
const HUNGER = { heal: 0.004, kill: 6 } as const;
const UNBROKEN_HP = 0.15;

const string = (): StringSpec => (wrathHeld() >= WRATH.mark ? FOUR : THREE);

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(string());
    case "heavy":
      return pressHeavy(string());
    case "evade":
      return evade(tech("al_ob_rush") > 0 ? "rushLong" : "rush");
    case "core":
      return startBearing();
    case "skill":
      return start("chains");
    case "burst":
      return spendBurst() && start("verdict");
  }
}

function tick(dt: number): void {
  tickWrath(dt);
  tickBear(dt);
  tickCall(dt, bearing(), CALL);
  const run = hero.run;
  if (
    run?.id === "cleave" &&
    run.held &&
    run.t >= QUAKE.holdFrom &&
    run.landed === 0 &&
    wrathHeld() >= QUAKE.least &&
    hero.ground
  ) {
    start("quake", { n: takeWrath(tech("al_ob_quake") > 1 ? QUAKE.kept : 0) });
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  const borne = meetBear(blow);
  if (borne !== undefined) {
    return borne;
  }
  if (hero.run && RUSHES.has(hero.run.id)) {
    return { kind: "soak", share: RUSH_TAKEN };
  }
  return null;
}

function ended(run: MoveRun): void {
  if (run.id === "plunge" && hero.ground) {
    plungeLands();
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  const shaped = shapeShared(spec, run);
  if (run && RUSHES.has(run.id) && tech("al_ob_rush") > 1) {
    return { ...shaped, kind: "heavy", breaks: 1 };
  }
  if (!run || !CUTS.has(run.id)) {
    return shaped;
  }
  const reach = savageReach();
  const [x0, y0, x1, y1] = shaped.box;
  return { ...shaped, box: [x0 * reach, y0, x1 * reach, y1], power: shaped.power * savagePower() };
}

function landed(hit: Landed): void {
  landedShared(hit);
  if (hit.kind === "light" && wrathHeld() > 0 && tech("al_ob_hunger") > 0) {
    hero.hp = Math.min(progress.stats.hp, hero.hp + progress.stats.hp * HUNGER.heal);
  }
  if (hit.kind === "execute" && hit.spec.weight === "crush" && tech("al_ob_ember") > 1) {
    gainWrath(WRATH.full);
  }
}

function felled(): void {
  if (tech("al_ob_hunger") > 1) {
    gainWrath(HUNGER.kill);
  }
}

function hurt(): void {
  if (hero.hp > 0 || !ascended("al_unbroken") || wrathHeld() < WRATH.mark) {
    return;
  }
  spendAllWrath();
  hero.hp = progress.stats.hp * UNBROKEN_HP;
  vfx({ kind: "impactFrame", life: 0.06 });
}

export const OATHBREAKER: HeroKit = {
  moves: OATHBREAKER_MOVES,
  own: (): OathbreakerState => ({ ...freshWrath(), ...freshBear(), ...freshCall() }),
  press,
  tick,
  meets,
  ended,
  shape,
  landed,
  felled,
  hurt,
  pace: bearPace,
  gauge: wrathGauge,
};
