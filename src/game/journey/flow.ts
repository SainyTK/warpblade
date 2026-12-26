import { heal } from "../../combat";
import { EXPEDITION, LORDS, SECRET_AFTER, SECRET_LORD } from "../../constants/journey";
import { PACTS } from "../../constants/pacts";
import { STAGE_ORDER } from "../../constants/stageGraph";
import { CHARACTERS } from "../../heroes/roster";
import { track } from "../../services/analytics";
import { forgetJourney, loadJourney, saveJourney } from "../../services/journeyStorage";
import { isPlaytestSession } from "../../services/playtestStart";
import { STAGES } from "../../stages";
import { goalSource, startRunAchievements } from "../../store/achievements";
import { clearBonds, setDepthRates, swearVows, takePact } from "../../store/bonds";
import { journeyBest, noteJourney } from "../../store/journeyRecords";
import { noteSeen } from "../../store/seen";
import { foundTools, isStageOpen, startRunUnlocks } from "../../store/unlocks";
import type { PactId } from "../../types/bond";
import type { EnemyType } from "../../types/enemy";
import type { Door, Journey, JourneyMode, JourneyResult, LegPay } from "../../types/journey";
import type { RunOutcome } from "../../types/run";
import { BASE_FORM } from "../../utils/forms";
import { dealDoors, expeditionLeg, isDeep, lordLeg } from "../../utils/journeyPlan";
import { parseJourney } from "../../utils/journeySave";
import { xpToReach } from "../../utils/progression";
import { pactSeenId } from "../../utils/seen";
import { feat } from "../feat";
import { beginForm, grantTools } from "../formStart";
import { gainXp, openPicks } from "../progress";
import { resetRun } from "../run";
import { character, game, progress, rng, setCharacter } from "../state";
import { carryHero, crystalLeft, enterLeg, wearCarried } from "./carry";
import { currentJourney, setJourney, updateJourney } from "./state";

const PACT_CHOICES = 3;
const TOP_LEVEL = 30;

const fresh = (mode: JourneyMode): Journey => ({
  mode,
  hero: character.id,
  leg: 1,
  cleared: 0,
  phase: "doors",
  doors: [],
  door: null,
  pactChoices: [],
  pacts: [],
  lords: [],
  crystal: 1,
  coins: 0,
  kills: 0,
  seconds: 0,
  carried: null,
});

const openStages = () => STAGE_ORDER.filter(isStageOpen);

function setOut(mode: JourneyMode): void {
  resetRun("");
  clearBonds();
  swearVows([]);
  setDepthRates({});
  setJourney(fresh(mode));
  beginForm(BASE_FORM);
  startRunAchievements();
  startRunUnlocks();
  grantTools(foundTools());
  track("run_start", { hero: character.id, coop: false, stage: mode, hyper: 0 });
}

export function startExpedition(): void {
  setOut("expedition");
  updateJourney({ doors: dealDoors(1, openStages(), null, rng), carried: carryHero() });
}

export function metLords(): EnemyType[] {
  const { foes } = goalSource().stats;
  const all = STAGE_ORDER.map((stage) => STAGES[stage].boss);
  return isPlaytestSession() ? all : all.filter((boss) => (foes[boss] ?? 0) > 0);
}

export const lordsOpen = (): boolean => metLords().length >= LORDS.least;

const stageOfLord = (boss: EnemyType) => STAGE_ORDER.find((stage) => STAGES[stage].boss === boss) ?? "citadel";

function enterLord(journey: Journey): void {
  const boss = journey.lords[journey.leg - 1];
  const doors = journey.leg - 1;
  const { foeHp, foeDamage } = LORDS;
  setDepthRates({ foeHp: foeHp.first + foeHp.more * doors, foeDamage: foeDamage.first + foeDamage.more * doors });
  updateJourney({ phase: "fight" });
  enterLeg(stageOfLord(boss), lordLeg(boss, journey.crystal), `Door ${journey.leg}`);
}

export function startLords(): void {
  setOut("lords");
  const met = rng.shuffle(metLords());
  const lords = met.length >= SECRET_AFTER ? [...met, SECRET_LORD] : met;
  gainXp(xpToReach(TOP_LEVEL) - xpToReach(1));
  progress.picks = [...LORDS.draft];
  enterLord(updateJourney({ lords }));
  openPicks();
}

export function chooseDoor(index: number): Door | null {
  const journey = currentJourney();
  const door = journey?.doors[index];
  if (!journey || !door || !journey.carried) {
    return null;
  }
  updateJourney({ phase: "fight", door });
  wearCarried(journey.carried);
  const depth = Math.max(0, journey.leg - EXPEDITION.legs);
  const { foeHp, foeDamage } = EXPEDITION.perDeepLeg;
  setDepthRates({ foeHp: foeHp ** depth, foeDamage: foeDamage ** depth, gold: EXPEDITION.foeGold });
  enterLeg(door.stage, expeditionLeg(journey.leg, door, journey.crystal), "");
  return door;
}

function payGold(leg: number): number {
  return EXPEDITION.goldPay + EXPEDITION.goldPerLeg * leg;
}

function collect(pay: LegPay, journey: Journey): Partial<Journey> {
  if (pay === "technique") {
    progress.picks = [...progress.picks, "technique", "technique"];
  }
  if (pay === "mend") {
    heal(EXPEDITION.mendPay.hero);
    return { crystal: Math.min(1, journey.crystal + EXPEDITION.mendPay.crystal) };
  }
  if (pay === "gold") {
    game.coins += payGold(journey.leg);
  }
  return {};
}

const dealPacts = (held: readonly PactId[]): PactId[] =>
  rng.shuffle(PACTS.map((pact) => pact.id).filter((id) => !held.includes(id))).slice(0, PACT_CHOICES);

function nextDoors(journey: Journey): Partial<Journey> {
  const leg = journey.leg + 1;
  return { leg, phase: "doors", doors: dealDoors(leg, openStages(), journey.door?.stage ?? null, rng) };
}

function rest(journey: Journey): Journey {
  const atHome = journey.leg === EXPEDITION.legs || isDeep(journey.leg);
  return updateJourney(atHome ? { phase: "home" } : nextDoors(journey));
}

function keep(): void {
  const journey = updateJourney({ carried: carryHero(), coins: game.coins });
  saveJourney(journey);
}

function expeditionLegWon(journey: Journey): void {
  heal(EXPEDITION.legMend);
  const pay = journey.door?.pay ?? "mend";
  const paid = updateJourney({ cleared: journey.cleared + 1, crystal: crystalLeft() });
  const settled = updateJourney(collect(pay, paid));
  feat({ kind: "legCleared", legs: settled.cleared });
  if (settled.leg === EXPEDITION.legs) {
    feat({ kind: "expeditionDone" });
  }
  if (pay === "pact" && settled.pacts.length < PACTS.length) {
    updateJourney({ phase: "pacts", pactChoices: dealPacts(settled.pacts) });
  } else {
    rest(settled);
  }
  keep();
}

function lordFelled(journey: Journey): boolean {
  heal(LORDS.mend);
  const next = updateJourney({ cleared: journey.cleared + 1, leg: journey.leg + 1, crystal: crystalLeft() });
  feat({ kind: "lordsFelled", lords: next.cleared });
  if (next.leg > next.lords.length) {
    return false;
  }
  progress.picks = ["technique"];
  enterLord(next);
  openPicks();
  return true;
}

export const secretLordFelled = (): boolean => {
  const journey = currentJourney();
  return journey?.lords.at(-1) === SECRET_LORD && journey.cleared >= journey.lords.length;
};

export type LegAfter = "resting" | "fighting" | "over";

export function legEnded(outcome: RunOutcome): LegAfter {
  const journey = currentJourney();
  if (!journey || outcome !== "clear") {
    forgetJourney();
    return "over";
  }
  if (journey.mode === "lords") {
    return lordFelled(journey) ? "fighting" : "over";
  }
  expeditionLegWon(journey);
  return "resting";
}

export function choosePact(id: PactId): void {
  const journey = currentJourney();
  if (!journey?.pactChoices.includes(id)) {
    return;
  }
  takePact(id);
  noteSeen(pactSeenId(id));
  feat({ kind: "pactTaken" });
  rest(updateJourney({ pacts: [...journey.pacts, id], pactChoices: [] }));
  keep();
}

export function goDeeper(): void {
  const journey = currentJourney();
  if (journey?.phase === "home") {
    updateJourney(nextDoors(journey));
    keep();
  }
}

export function goHome(): void {
  forgetJourney();
}

export function journeyResult(): JourneyResult | undefined {
  const journey = currentJourney();
  if (!journey) {
    return undefined;
  }
  const record = noteJourney(journey.mode, journey.cleared);
  return {
    mode: journey.mode,
    legs: journey.cleared,
    goal: journey.mode === "lords" ? journey.lords.length : EXPEDITION.legs,
    best: journeyBest(journey.mode),
    record,
    pacts: journey.pacts,
  };
}

const saved = (): Journey | null =>
  parseJourney(
    loadJourney(),
    CHARACTERS.map((c) => c.id),
    STAGE_ORDER,
  );

export const canResume = (): Journey | null => currentJourney() ?? saved();

export function resumeExpedition(): boolean {
  const journey = saved();
  const owner = CHARACTERS.find((c) => c.id === journey?.hero);
  if (!journey?.carried || !owner) {
    return false;
  }
  setCharacter(owner);
  resetRun("");
  clearBonds();
  setJourney(journey);
  for (const id of journey.pacts) {
    takePact(id);
  }
  wearCarried(journey.carried);
  game.coins = journey.coins;
  startRunAchievements();
  startRunUnlocks();
  return true;
}

export const journeyView = currentJourney;
