import {
  ascended,
  evade,
  own,
  pressHeavy,
  pressLight,
  type StringSpec,
  slam,
  spendBurst,
  start,
  strikeAround,
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import {
  type CommonState,
  commonBegan,
  commonEnded,
  commonFelled,
  commonLanded,
  commonMeets,
  commonSettled,
  commonShape,
  commonTick,
  freshCommon,
  rushPace,
} from "../shared/common";
import { type RisenState, risenBlow, riseWithLift, settleRisen } from "../shared/lift";
import { throwCrown } from "./crown";
import { bringLight, mirrorEdge } from "./light";
import { freshMantle, type MantleState, mantleMeets, mantleViews } from "./mantle";
import { PRISM_MOVES } from "./moves";
import { plateMeets } from "./plate";
import { lodge, type ShardState, shardViews, shatterNear, tickShards } from "./shards";
import { standingWardMeets } from "./standingWard";
import { freshWard, pressWard, tickWard, WARD, type WardState, warding, wardMeets, wardPace } from "./ward";

interface PrismState extends ShardState, RisenState, CommonState, MantleState, WardState {}

const STRING: StringSpec = {
  lights: ["cut1", "cut2", "cut3"],
  enders: ["lift", "crescent", "riftbreaker"],
  heavy: "cleave",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const ENDERS: ReadonlySet<string> = new Set(["lift", "crescent", "riftbreaker", "cleave"]);
const SHATTER_REACH = 64;

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade();
    case "core":
      return pressWard();
    case "skill":
      return start("lance");
    case "burst":
      return spendBurst() && start("burst");
  }
}

const meets = (blow: FoeBlow): BlowAnswer =>
  wardMeets(blow) ?? standingWardMeets(blow) ?? mantleMeets(blow) ?? commonMeets(blow) ?? plateMeets(blow);

function ended(run: MoveRun): void {
  commonEnded(run);
  if (run.id === "crescent" && tech("k_moon") > 1) {
    start("crescent2");
  }
  if (run.id === "plunge" && hero.ground) {
    strikeAround(hero.x, hero.y - 10, 40, { power: 1.5, breaks: 1, push: 140 }, { kind: "heavy", move: "plunge" });
    shatterNear(hero.x, SHATTER_REACH);
    throwCrown();
    slam(hero.x, hero.y, 66);
  }
}

function shape(blow: HitSpec, run: MoveRun | null): HitSpec {
  const spec = commonShape(blow, run);
  if (run?.id === "crescent" && tech("k_moon") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * 1.5, y0, x1 * 1.5, y1] };
  }
  return risenBlow(spec, run);
}

function landed(hit: Landed): void {
  const run = hero.run;
  commonLanded(hit);
  if (hit.kind === "light" && hit.move === run?.id) {
    lodge(hit.foe);
    return;
  }
  if (!run || !ENDERS.has(run.id) || hit.move !== run.id || run.n > 0) {
    return;
  }
  run.n = 1;
  shatterNear(hit.foe.x, SHATTER_REACH);
  mirrorEdge();
  if (ascended("k_lightbringer")) {
    bringLight();
  }
}

export const PRISM_KNIGHT: HeroKit = {
  moves: PRISM_MOVES,
  own: (): PrismState => ({
    ...freshCommon(),
    ...freshMantle(),
    ...freshWard(),
    shards: new Map(),
    risen: false,
  }),
  press,
  tick(dt) {
    tickShards();
    tickWard(dt);
    commonTick(dt);
  },
  began(run) {
    if (run.id === "lift") {
      riseWithLift();
    }
    commonBegan(run);
  },
  ended,
  shape,
  landed,
  felled: commonFelled,
  meets,
  landedOnFloor() {
    settleRisen();
    commonSettled();
  },
  views: () => [...shardViews(), ...mantleViews()],
  pace: () => wardPace() * rushPace(),
  haste: rushPace,
  gauge: () => ({
    kind: "bar",
    label: "WARD",
    value: own<PrismState>().ward,
    max: WARD.full,
    lit: warding(),
    marks: [WARD.least],
  }),
};
