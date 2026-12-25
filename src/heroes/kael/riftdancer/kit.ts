import {
  ascended,
  downHeld,
  evade,
  giveEnergy,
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
import { type AnchorState, anchorCap, freshAnchors, giveAnchor, spendAnchor, tickAnchors } from "../shared/anchors";
import { type RisenState, risenBlow, riseWithLift, settleRisen } from "../shared/lift";
import { riftCross } from "../shared/riftCross";
import { type SwordState, swordsOut } from "../shared/sword";
import { warpTo } from "../shared/warp";
import { RIFT_MOVES } from "./moves";
import { openRift, openShortRift, riftBlast } from "./rifts";

interface DancerState extends AnchorState, SwordState, RisenState {
  /** warps one after another, and seconds left to keep the row */
  row: number;
  rowLeft: number;
}

const STRING: StringSpec = {
  lights: ["cut1", "cut2", "cut3", "cut4"],
  enders: ["lift", "crescent", "riftbreaker"],
  heavy: "cleave",
  airLights: ["air1", "air2", "air1", "air2"],
  airHeavy: "plunge",
};

const CHEST = 17;
const ROW_SECONDS = 1.6;
const ROW_POWER = 0.25;
const FREE_EVERY = 3;
const HUNGER_ENERGY = 5;
const FANG_RIFT = 70;
const STAR = { radius: 44, size: 78 } as const;

const swordsHeld = (): number => (ascended("k_threefold") ? 3 : 2);
const canThrow = (): boolean => swordsOut().length < swordsHeld();

function throwNext(): boolean {
  if (!spendAnchor()) {
    return true;
  }
  return start(downHeld() ? "plant" : "throw", { n: hero.face });
}

/** go through every sword in the world, the nearest first, and leave a rift behind each leg */
function crossSwords(): boolean {
  const state = own<DancerState>();
  const path = [...swordsOut()].sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x));
  state.row = state.rowLeft > 0 ? state.row + 1 : 1;
  state.rowLeft = ROW_SECONDS;
  const power = tech("k_rift_endless") > 0 ? 1 + ROW_POWER * (state.row - 1) : 1;
  for (const sword of path) {
    const cut = warpTo(sword, power);
    openRift([cut.from[0], cut.from[1] - CHEST], [cut.to[0], cut.to[1] - CHEST]);
    if (tech("k_rift_hunger") > 0) {
      giveEnergy(cut.hits.length * HUNGER_ENERGY);
    }
    if (tech("k_rift_hunger") > 1 && cut.hits.some((hit) => hit.killed)) {
      giveAnchor();
    }
  }
  if (tech("k_rift_endless") > 1 && state.row % FREE_EVERY === 0) {
    giveAnchor(path.length);
  }
  return start("arrive");
}

/** U throws while a sword is in hand, and crosses once both stand; down and U crosses with what is out */
function pressCore(): boolean {
  const out = swordsOut().length;
  if (out > 0 && (!canThrow() || downHeld() || own<DancerState>().anchors < 1)) {
    return crossSwords();
  }
  return throwNext();
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade();
    case "core":
      return pressCore();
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
  }
  if (run.id === "lift") {
    riseWithLift();
  }
}

function ended(run: MoveRun): void {
  if (run.id === "evade") {
    openShortRift(hero.x, hero.y - CHEST, -hero.face, 46);
  }
  if (run.id === "cut4" && run.landed > 0 && tech("k_rift_fangs") > 1) {
    openShortRift(hero.x, hero.y - CHEST, hero.face, FANG_RIFT);
  }
  if (run.id === "crescent" && tech("k_moon") > 1) {
    start("crescent2");
  }
  if (run.id === "plunge" && hero.ground) {
    const starred = tech("k_rift_star") > 0;
    riftBlast(hero.x, hero.y - 10, starred ? STAR.radius : 28, tech("k_rift_star") > 1 ? 2 : 1);
    slam(hero.x, hero.y, starred ? STAR.size : 52);
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (run?.id === "cut4" && tech("k_rift_fangs") > 0) {
    return { ...spec, until: (spec.until ?? spec.at) + 0.08, every: 0.07 };
  }
  if (run?.id === "crescent" && tech("k_moon") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * 1.5, y0, x1 * 1.5, y1] };
  }
  return risenBlow(spec, run);
}

function landed(hit: Landed): void {
  if (hit.kind === "heavy") {
    giveAnchor(0.34);
  }
}

export const RIFT_DANCER: HeroKit = {
  moves: RIFT_MOVES,
  own: (): DancerState => ({ ...freshAnchors(), swords: [], row: 0, rowLeft: 0, risen: false }),
  press,
  tick(dt) {
    tickAnchors(dt);
    const state = own<DancerState>();
    state.rowLeft = Math.max(0, state.rowLeft - dt);
  },
  began,
  ended,
  shape,
  landed,
  landedOnFloor: settleRisen,
  perfect() {
    if (tech("k_rift_slip") > 0) {
      openShortRift(hero.x - 30, hero.y - CHEST, 1, 60, 0.05);
    }
    if (tech("k_rift_slip") > 1) {
      giveAnchor();
    }
  },
  gauge: () => ({
    kind: "pips",
    label: "ANCHORS",
    value: own<DancerState>().anchors,
    max: anchorCap(),
    lit: swordsOut().length > 0,
  }),
};
