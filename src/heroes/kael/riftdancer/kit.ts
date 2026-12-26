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
  tech,
} from "../../../combat";
import { hero } from "../../../game/state";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { type AnchorState, anchorCap, freshAnchors, giveAnchor, tickAnchors } from "../shared/anchors";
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
import { riftCross } from "../shared/riftCross";
import { type SwordState, swordsOut } from "../shared/sword";
import { buriedShare } from "./buried";
import { type CrossState, freeNextCrossing, freshCross, pressCross, tickCross } from "./crossing";
import { RIFT_MOVES } from "./moves";
import { freshScars, type ScarState, tickScars } from "./reaping";
import { openRift, openShortRift, riftBlast } from "./rifts";
import { freshSelf, type SelfState, selfViews, tickSelf } from "./secondSelf";
import { freshSkate, type SkateState, skateBegan, tickSkate } from "./skater";
import { gyreShape, openThreads, spinOut } from "./weave";

interface DancerState
  extends AnchorState,
    SwordState,
    RisenState,
    CommonState,
    CrossState,
    ScarState,
    SelfState,
    SkateState {}

const STRING: StringSpec = {
  lights: ["cut1", "cut2", "cut3", "cut4"],
  enders: ["lift", "crescent", "riftbreaker"],
  heavy: "cleave",
  airLights: ["air1", "air2", "air1", "air2"],
  airHeavy: "plunge",
};

const CHEST = 17;
const FANG_RIFT = 70;
const BLINK_RIFT = 46;
const STAR = { radius: 44, size: 78 } as const;

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade(ascended("k_walk") ? "riftwalk" : "evade");
    case "core":
      return pressCross();
    case "skill":
      return start("riftcross");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function began(run: MoveRun): void {
  if (run.id === "throw" || run.id === "plant") {
    run.n = hero.face;
  }
  if (run.id === "riftcross") {
    riftCross(3);
    openThreads();
  }
  if (run.id === "lift") {
    riseWithLift();
  }
  skateBegan(run);
  commonBegan(run);
}

function ended(run: MoveRun): void {
  commonEnded(run);
  if (run.id === "evade") {
    openShortRift(hero.x, hero.y - CHEST, -hero.face, BLINK_RIFT);
  }
  if (run.id === "riftwalk") {
    const y = hero.y - CHEST;
    openRift({ x: own<SkateState>().blinkFrom, y }, { x: hero.x, y });
  }
  if (run.id === "cut4" && run.landed > 0 && tech("k_rift_fangs") > 1) {
    openShortRift(hero.x, hero.y - CHEST, hero.face, FANG_RIFT);
  }
  spinOut(run);
  if (run.id === "crescent" && tech("k_moon") > 1) {
    start("crescent2");
  }
  if (run.id === "plunge" && hero.ground) {
    const starred = tech("k_rift_star") > 0;
    riftBlast(hero.x, hero.y - 10, starred ? STAR.radius : 28, tech("k_rift_star") > 1 ? 2 : 1);
    slam(hero.x, hero.y, starred ? STAR.size : 52);
  }
}

function shape(blow: HitSpec, run: MoveRun | null): HitSpec {
  const spec = commonShape(blow, run);
  if (run?.id === "cut4" && tech("k_rift_fangs") > 0) {
    return { ...spec, until: (spec.until ?? spec.at) + 0.08, every: 0.07 };
  }
  if (run?.id === "crescent") {
    const [x0, y0, x1, y1] = spec.box;
    const wide = tech("k_moon") > 0 ? 1.5 : 1;
    const reached: HitSpec = { ...spec, box: [x0 * wide, y0, x1 * wide, y1] };
    return run.def.hits?.includes(blow) ? gyreShape(reached) : reached;
  }
  return risenBlow(spec, run);
}

function landed(hit: Landed): void {
  commonLanded(hit);
  if (hit.kind === "heavy") {
    giveAnchor(0.34);
  }
}

function perfect(): void {
  if (tech("k_rift_slip") > 0) {
    openShortRift(hero.x - 30, hero.y - CHEST, 1, 60, 0.05);
  }
  if (tech("k_rift_slip") > 1) {
    giveAnchor();
  }
  freeNextCrossing();
}

export const RIFT_DANCER: HeroKit = {
  moves: RIFT_MOVES,
  own: (): DancerState => ({
    ...freshAnchors(),
    ...freshCommon(),
    ...freshCross(),
    ...freshScars(),
    ...freshSelf(),
    ...freshSkate(),
    swords: [],
    risen: false,
  }),
  press,
  tick(dt) {
    tickAnchors(dt);
    commonTick(dt);
    tickCross(dt);
    tickScars(dt);
    tickSelf();
    tickSkate();
  },
  began,
  ended,
  shape,
  against: buriedShare,
  landed,
  felled: commonFelled,
  meets: commonMeets,
  landedOnFloor() {
    settleRisen();
    commonSettled();
  },
  perfect,
  views: selfViews,
  pace: rushPace,
  haste: rushPace,
  gauge: () => ({
    kind: "pips",
    label: "ANCHORS",
    value: own<DancerState>().anchors,
    max: anchorCap(),
    lit: swordsOut().length > 0,
  }),
};
