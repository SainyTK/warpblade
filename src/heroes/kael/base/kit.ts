import {
  downHeld,
  evade,
  formRamp,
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
import { sfx } from "../../../services/audio";
import type { HeroKit } from "../../../types/kit";
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { vfx } from "../../../vfx";
import { type AnchorState, anchorCap, freshAnchors, giveAnchor, spendAnchor, tickAnchors } from "../shared/anchors";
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
import { warpTo } from "../shared/warp";
import { KAEL_AIR, KAEL_CORE, KAEL_HEAVIES, KAEL_STRING } from "./moves";

interface KaelState extends AnchorState, SwordState, RisenState, CommonState {
  palms: number;
}

const ARMED: StringSpec = {
  lights: ["cut1", "cut2", "cut3", "cut4"],
  enders: ["lift", "crescent", "riftbreaker"],
  heavy: "cleave",
  airLights: ["air1", "air2", "air1"],
  airHeavy: "plunge",
};

const BARE: StringSpec = {
  lights: ["palm1", "palm2"],
  enders: ["palmHeavy"],
  heavy: "palmHeavy",
  airLights: ["palm1", "palm2", "palm1"],
  airHeavy: "palmHeavy",
};

const HEAVY_ANCHOR_SHARE = 0.34;
const PLUNGE_SHOCK = { radius: 34, power: 1.2 } as const;

const armed = (): boolean => swordsOut().length === 0;

function pressCore(): boolean {
  const sword = swordsOut().at(0);
  if (sword) {
    warpTo(sword);
    return start("arrive");
  }
  if (!spendAnchor()) {
    return true;
  }
  return start(downHeld() ? "plant" : "throw", { n: hero.face });
}

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(armed() ? ARMED : BARE);
    case "heavy":
      return pressHeavy(armed() ? ARMED : BARE);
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
    riftCross();
  }
  if (run.id === "lift") {
    riseWithLift();
  }
  commonBegan(run);
}

function ended(run: MoveRun): void {
  commonEnded(run);
  if (run.id === "plunge" && hero.ground) {
    strikeAround(
      hero.x,
      hero.y - 10,
      PLUNGE_SHOCK.radius,
      { power: PLUNGE_SHOCK.power, breaks: 1, push: 140 },
      {
        kind: "heavy",
        move: "plunge",
      },
    );
    slam(hero.x, hero.y, 60);
  }
  if (run.id === "crescent" && tech("k_moon") > 1) {
    start("crescent2");
  }
}

function shape(blow: HitSpec, run: MoveRun | null): HitSpec {
  const spec = commonShape(blow, run);
  if (!run) {
    return spec;
  }
  if (run.id === "crescent" && tech("k_moon") > 0) {
    const [x0, y0, x1, y1] = spec.box;
    return { ...spec, box: [x0 * 1.5, y0, x1 * 1.5, y1] };
  }
  if (run.id.startsWith("palm") && tech("k_palm") > 0) {
    return { ...spec, power: spec.power * 2 };
  }
  return risenBlow(spec, run);
}

function landed(hit: Landed): void {
  const state = own<KaelState>();
  commonLanded(hit);
  if (hit.kind === "heavy") {
    giveAnchor(HEAVY_ANCHOR_SHARE);
  }
  if (hit.move?.startsWith("palm") && tech("k_palm") > 1) {
    state.palms++;
    if (state.palms % 3 === 0) {
      giveAnchor();
    }
  }
}

function drawFullMoon(run: MoveRun): void {
  if (run.id !== "crescent" || tech("k_moon") === 0) {
    return;
  }
  vfx({ kind: "ring", x: hero.x, y: hero.y - 14, ramp: formRamp(), radius: 66, life: 0.26, bend: 0.2 });
  sfx.swingHeavy(0.85);
}

export const WARP_KNIGHT: HeroKit = {
  moves: { ...KAEL_STRING, ...KAEL_HEAVIES, ...KAEL_AIR, ...KAEL_CORE },
  own: (): KaelState => ({ ...freshAnchors(), ...freshCommon(), swords: [], palms: 0, risen: false }),
  press,
  tick(dt) {
    tickAnchors(dt);
    commonTick(dt);
  },
  began(run) {
    began(run);
    drawFullMoon(run);
  },
  ended,
  shape,
  landed,
  felled: commonFelled,
  meets: commonMeets,
  landedOnFloor() {
    settleRisen();
    commonSettled();
  },
  pace: rushPace,
  haste: rushPace,
  guise: () => (armed() ? "" : "bare"),
  gauge: () => ({
    kind: "pips",
    label: "ANCHORS",
    value: own<KaelState>().anchors,
    max: anchorCap(),
    lit: !armed(),
  }),
};
