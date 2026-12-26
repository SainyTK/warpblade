import { evade, heal, pressHeavy, pressLight, type StringSpec, spendBurst, start, tech } from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { type CallState, freshCall, tickCall } from "../shared/call";
import {
  answered,
  type CommonState,
  commonBegan,
  commonEnded,
  commonLanded,
  commonShape,
  commonTick,
  freshCommon,
  standFast,
  vowShare,
} from "../shared/common";
import { plungeLands } from "../shared/plunge";
import { landedShared, shapeShared } from "../shared/techniques";
import { type BearState, bearing, bearPace, freshBear, meetBear, startBearing, tickBear } from "./bear";
import { freshPrice, type PriceState, payInBlood } from "./bloodPrice";
import { boilHaste, dropAnvil, fireShare, ironSkin, setAlight } from "./embers";
import { dragIn, freshHarvest, type HarvestState } from "./harvest";
import { OATHBREAKER_MOVES } from "./moves";
import { freshPayback, type PaybackState } from "./payback";
import { savagePower, savageReach } from "./savage";
import { standUnbroken } from "./unbroken";
import { freshWrath, gainWrath, takeWrath, tickWrath, WRATH, type WrathState, wrathGauge, wrathHeld } from "./wrath";

type OathbreakerState = WrathState & BearState & CallState & CommonState & PaybackState & HarvestState & PriceState;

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
  commonTick(dt);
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
    return answered(borne);
  }
  if (hero.run && RUSHES.has(hero.run.id)) {
    return { kind: "soak", share: RUSH_TAKEN };
  }
  return ironSkin(blow) ?? standFast(blow);
}

function began(run: MoveRun): void {
  commonBegan(run);
  payInBlood(run);
  dragIn(run);
}

function ended(run: MoveRun): void {
  commonEnded(run);
  if (run.id === "plunge" && hero.ground) {
    plungeLands();
    dropAnvil();
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  const shaped = shapeShared(commonShape(spec, run), run);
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
  commonLanded(hit);
  setAlight(hit);
  if (hit.kind === "light" && wrathHeld() > 0 && tech("al_ob_hunger") > 0) {
    heal(HUNGER.heal);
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

export const OATHBREAKER: HeroKit = {
  moves: OATHBREAKER_MOVES,
  own: (): OathbreakerState => ({
    ...freshWrath(),
    ...freshBear(),
    ...freshCall(),
    ...freshCommon(),
    ...freshPayback(),
    ...freshHarvest(),
    ...freshPrice(),
  }),
  press,
  tick,
  meets,
  began,
  ended,
  shape,
  against: (foe) => vowShare() * fireShare(foe),
  landed,
  felled,
  hurt: standUnbroken,
  pace: bearPace,
  haste: boilHaste,
  gauge: wrathGauge,
};
