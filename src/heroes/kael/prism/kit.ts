import {
  ascended,
  cutRun,
  evade,
  own,
  pressHeavy,
  pressLight,
  refuseCore,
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
import { type RisenState, risenBlow, riseWithLift, settleRisen } from "../shared/lift";
import { bringLight, mirrorEdge, refract } from "./light";
import { PRISM_MOVES } from "./moves";
import { lodge, type ShardState, shardViews, shatterNear, tickShards } from "./shards";

interface PrismState extends ShardState, RisenState {
  /** the light left in the ward, 0 to 100 */
  ward: number;
}

const STRING: StringSpec = {
  lights: ["cut1", "cut2", "cut3"],
  enders: ["lift", "crescent", "riftbreaker"],
  heavy: "cleave",
  airLights: ["air1", "air2"],
  airHeavy: "plunge",
};

const ENDERS: ReadonlySet<string> = new Set(["lift", "crescent", "riftbreaker", "cleave"]);
const WARD = { full: 100, least: 12, drain: 24, shortest: 0.14, mend: 15, back: 38 } as const;
const SHATTER_REACH = 64;
const BASTION_PACE = 0.45;
const BASTION_SOAK = 0.5;

const warding = (): boolean => hero.run?.id === "ward";

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade();
    case "core":
      if (own<PrismState>().ward < WARD.least) {
        refuseCore();
        return true;
      }
      return start("ward");
    case "skill":
      return start("lance");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function tick(dt: number): void {
  tickShards();
  const state = own<PrismState>();
  if (!warding()) {
    state.ward = Math.min(WARD.full, state.ward + WARD.mend * dt);
    return;
  }
  state.ward -= WARD.drain * dt;
  if (state.ward <= 0 || (!hero.run?.held && (hero.run?.t ?? 0) > WARD.shortest)) {
    state.ward = Math.max(0, state.ward);
    cutRun();
    hero.state = hero.ground ? "idle" : "air";
  }
}

const inFront = (blow: FoeBlow): boolean => Math.sign(blow.fromX - hero.x) !== -hero.face;

function meets(blow: FoeBlow): BlowAnswer {
  if (!warding() || !inFront(blow)) {
    return null;
  }
  if (blow.red) {
    return tech("k_prism_bastion") > 1 ? { kind: "soak", share: BASTION_SOAK } : null;
  }
  const state = own<PrismState>();
  state.ward = Math.min(WARD.full, state.ward + WARD.back);
  refract(blow.foe);
  start("refract");
  return { kind: "counter" };
}

function ended(run: MoveRun): void {
  if (run.id === "crescent" && tech("k_moon") > 1) {
    start("crescent2");
  }
  if (run.id === "plunge" && hero.ground) {
    strikeAround(hero.x, hero.y - 10, 40, { power: 1.5, breaks: 1, push: 140 }, { kind: "heavy", move: "plunge" });
    shatterNear(hero.x, SHATTER_REACH);
    slam(hero.x, hero.y, 66);
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (run?.id === "crescent" && tech("k_moon") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * 1.5, y0, x1 * 1.5, y1] };
  }
  return risenBlow(spec, run);
}

/** the first foe an ender strikes sets off the rest: every shard near by breaks once per ender */
function landed(hit: Landed): void {
  const run = hero.run;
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
  own: (): PrismState => ({ shards: new Map(), ward: WARD.full, risen: false }),
  press,
  tick,
  began(run) {
    if (run.id === "lift") {
      riseWithLift();
    }
  },
  ended,
  shape,
  landed,
  meets,
  landedOnFloor: settleRisen,
  views: shardViews,
  pace: () => (warding() ? (tech("k_prism_bastion") > 0 ? BASTION_PACE : 0) : 1),
  gauge: () => ({
    kind: "bar",
    label: "WARD",
    value: own<PrismState>().ward,
    max: WARD.full,
    lit: warding(),
    marks: [WARD.least],
  }),
};
