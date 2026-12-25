import {
  ascended,
  evade,
  own,
  pressHeavy,
  pressLight,
  type StringSpec,
  spendBurst,
  start,
  tech,
} from "../../../combat";
import { enemyBox } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { boxHit, heroBox } from "../../../game/world";
import type { HeroKit } from "../../../types/kit";
import type { BlowAnswer, Button, FoeBlow, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { ASSASSIN_RUN, ASSASSIN_TAG, assassinBlow, assassinMark, backstab } from "./assassin";
import { DAGGERS, SHADE_CUTS, SHADE_TOOLS } from "./moves";
import { freshPoison, type PoisonState, poison, poisoned, poisonViews, tickPoison } from "./poison";
import {
  freshVeil,
  giveVeil,
  hide,
  isHidden,
  killedFromHiding,
  reveal,
  tickVeil,
  type VeilState,
  vanish,
  veilAlpha,
  veilGauge,
} from "./veil";

interface ShadeState extends VeilState, PoisonState {}

const STRING: StringSpec = {
  lights: ["nsCut1", "nsCut2", "nsCut3", "nsCut4"],
  enders: ["fan", "flipThrow", "pin"],
  heavy: "dagger",
  airLights: ["airCut", "airCut"],
  airHeavy: "airThrow",
};

const PERFECT_HIDE = 1;
const AFTER_KNIVES = 2;
const HAMSTRING = 0.7;
const VENOM_BLIND = 0.2;

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(STRING);
    case "heavy":
      return pressHeavy(STRING);
    case "evade":
      return evade();
    case "core":
      return !vanish() || start("vanish");
    case "skill":
      return start("veil");
    case "burst":
      return spendBurst() && start("burst");
  }
}

const striking = (run: MoveRun): boolean =>
  (run.def.button === "light" || run.def.button === "heavy") && run.def.kind !== "execute";

function began(run: MoveRun): void {
  if (isHidden() && striking(run)) {
    run.n = ASSASSIN_RUN;
    reveal();
  }
}

function ended(run: MoveRun): void {
  if (run.id === "burst" && tech("ve_ns_hundred") > 1) {
    hide(AFTER_KNIVES);
  }
}

function shape(spec: HitSpec, run: MoveRun | null): HitSpec {
  if (!run?.def.hits?.includes(spec)) {
    return spec;
  }
  if (run.n === ASSASSIN_RUN) {
    return assassinBlow(spec);
  }
  if (!(run.id in SHADE_CUTS)) {
    return spec;
  }
  const stabbed = backstab(spec);
  return run.id === "nsCut4" && tech("ve_ns_cut") > 0 ? { ...stabbed, stun: HAMSTRING } : stabbed;
}

function landed(hit: Landed): void {
  if (hit.move === "dagger" || (hit.move === "burst" && tech("ve_ns_hundred") > 0)) {
    poison(hit.foe);
  }
  if (hit.move === "nsCut4" && tech("ve_ns_cut") > 1 && !hit.killed) {
    hit.foe.face = hero.face;
  }
  if (hit.spec.tag !== ASSASSIN_TAG) {
    return;
  }
  assassinMark(hit.foe);
  if (hit.killed) {
    killedFromHiding();
  }
}

function perfect(): void {
  if (hero.run?.id !== "evade") {
    return;
  }
  hide(PERFECT_HIDE);
  if (tech("ve_ns_roll") > 1) {
    giveVeil();
  }
}

function meets(blow: FoeBlow): BlowAnswer {
  return isHidden() && !blow.red ? { kind: "evade" } : null;
}

function rollPoison(): void {
  if (hero.run?.id !== "evade" || tech("ve_ns_roll") === 0) {
    return;
  }
  const body = heroBox();
  for (const foe of game.enemies) {
    if (foe.hp > 0 && !poisoned(foe) && boxHit(body, enemyBox(foe))) {
      poison(foe);
    }
  }
}

function blindPoisoned(): void {
  if (!ascended("ve_venom")) {
    return;
  }
  for (const foe of own<ShadeState>().poisoned.keys()) {
    foe.blind = Math.max(foe.blind, VENOM_BLIND);
  }
}

function tick(dt: number): void {
  tickVeil(dt);
  tickPoison(dt);
  rollPoison();
  blindPoisoned();
}

export const NIGHTSHADE: HeroKit = {
  moves: { ...SHADE_CUTS, ...DAGGERS, ...SHADE_TOOLS },
  own: (): ShadeState => ({ ...freshVeil(), ...freshPoison() }),
  press,
  tick,
  began,
  ended,
  shape,
  landed,
  perfect,
  meets,
  views: poisonViews,
  alpha: veilAlpha,
  hidden: isHidden,
  gauge: veilGauge,
};
