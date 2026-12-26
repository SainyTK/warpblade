import {
  boxFrom,
  downHeld,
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
import type { Button, HitSpec, Landed, MoveRun } from "../../../types/moves";
import { fired, landWithRounds } from "../shared/fired";
import { gunnerBegan, gunnerLanded, gunnerShape } from "../shared/gunner";
import { riteRounds } from "../shared/rites";
import { freshRounds, hotLeft, type RoundState, roundCap, roundPower, roundsLeft } from "../shared/rounds";
import { setOffIn } from "../shared/shot";
import { freshSmoke, type SmokeState, smokeAlpha, smoked, tickSmoke } from "../shared/smoke";
import { CALDER_CUTS, CALDER_GUN } from "./moves";
import { freshReload, judgeReload, RELOAD_RUN, type ReloadState, reloading, startReload, tickReload } from "./reload";
import { HOT_STAB, spendStabRound } from "./shots";
import { CUTS, cutLanded, freshTrigger, pressTrigger, type TriggerState, tickTrigger, windowOpen } from "./trigger";

interface TriggerBladeState extends RoundState, ReloadState, TriggerState, SmokeState {}

const LAST_CUT = "cut3";
const STRIKE_LEFT = 0.17;
const HOT_REACH = 1.9;
const LONG_STAB = 1.5;
const DROP_BLAST = { radius: 40, power: 2.2, push: 150 } as const;

const spec = (): StringSpec => {
  const heavy = roundsLeft() > 0 ? "stab" : "pommel";
  return { lights: ["cut1", "cut2", "cut3"], enders: [heavy], heavy, airLights: ["air1", "air2"], airHeavy: "dive" };
};

const kicked = (): boolean => tech("ca_recoil") > 0;

function shoot(): boolean {
  if (roundsLeft() < 1) {
    return startReload();
  }
  if (!hero.ground && downHeld()) {
    return start(kicked() ? "shotDownKick" : "shotDown");
  }
  return start(kicked() ? "shotKick" : "shot");
}

function pressCore(): boolean {
  if (reloading()) {
    judgeReload();
    return true;
  }
  if (hero.ground && downHeld()) {
    startReload();
    return true;
  }
  if (roundsLeft() > 0 && pressTrigger()) {
    return true;
  }
  shoot();
  return true;
}

const cutStriking = (): boolean => {
  const run = hero.run;
  return run !== null && CUTS.has(run.id) && run.t < STRIKE_LEFT;
};

function press(button: Button): boolean {
  switch (button) {
    case "light":
      return pressLight(spec());
    case "heavy":
      return !cutStriking() && pressHeavy(spec());
    case "evade":
      return evade();
    case "core":
      return pressCore();
    case "skill":
      return start("grenade");
    case "burst":
      return spendBurst() && start("burst");
  }
}

function lateShot(): void {
  const run = hero.run;
  if (hero.state === "hurt" || hero.state === "dead" || (run && !CUTS.has(run.id))) {
    return;
  }
  shoot();
}

function bladeSetsOff(): void {
  const run = hero.run;
  if (!run || (run.def.button !== "light" && run.def.button !== "heavy")) {
    return;
  }
  for (const hit of run.def.hits ?? []) {
    if (run.t >= hit.at && run.t <= (hit.until ?? hit.at)) {
      setOffIn(boxFrom(hero.x, hero.y, hero.face, hit.box));
    }
  }
}

function tick(dt: number): void {
  tickTrigger(dt, lateShot);
  tickReload(dt);
  tickSmoke(dt);
  if (roundsLeft() === 0 && !reloading() && hero.run?.id !== "burst") {
    startReload();
  }
  bladeSetsOff();
}

function began(run: MoveRun): void {
  gunnerBegan(run);
  if (run.id === "stab" || run.id === "dive") {
    spendStabRound(run);
  }
  if (run.id === "burst" || (run.id === "execute" && riteRounds())) {
    own<ReloadState>().reload = null;
  }
}

function ended(run: MoveRun): void {
  if (run.id !== "dive" || !hero.ground || run.n === 0) {
    return;
  }
  const power = run.n === HOT_STAB ? roundPower("hot") : 1;
  strikeAround(
    hero.x,
    hero.y - 10,
    DROP_BLAST.radius,
    fired({ power: DROP_BLAST.power * power, breaks: 1, push: DROP_BLAST.push }),
    { kind: "heavy", move: "dive" },
  );
  slam(hero.x, hero.y, 56);
}

function shape(drawn: HitSpec, run: MoveRun | null): HitSpec {
  const hit = gunnerShape(drawn, run);
  if (run?.id !== "stab") {
    return hit;
  }
  const [x0, y0, x1, y1] = hit.box;
  const reach = (run.n === HOT_STAB ? HOT_REACH : 1) * (tech("ca_stab") > 0 ? LONG_STAB : 1);
  const power = run.n === HOT_STAB ? roundPower("hot") : 1;
  return { ...hit, box: [x0, y0, x1 * reach, y1], power: hit.power * power };
}

function landed(hit: Landed): void {
  gunnerLanded(hit, LAST_CUT);
  if (hit.kind === "light" && hit.move && CUTS.has(hit.move)) {
    cutLanded(hit);
  }
}

export const TRIGGER_BLADE: HeroKit = {
  moves: { ...CALDER_CUTS, ...CALDER_GUN },
  own: (): TriggerBladeState => ({ ...freshRounds(), ...freshReload(), ...freshTrigger(), ...freshSmoke() }),
  press,
  tick,
  began,
  ended,
  shape,
  landed,
  landedOnFloor: landWithRounds,
  hidden: smoked,
  alpha: smokeAlpha,
  stands: () => (reloading() && hero.state === "idle" ? { frame: "reload" } : null),
  gauge: () => {
    const reload = reloading();
    if (reload) {
      return { kind: "bar", label: "RELOAD", value: reload.t, max: RELOAD_RUN, mark: reload.spot, lit: !reload.missed };
    }
    return { kind: "pips", label: "ROUNDS", value: roundsLeft(), max: roundCap(), hot: hotLeft(), lit: windowOpen() };
  },
};
