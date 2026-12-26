import { EVENT_SHARES, EVENT_USUAL, LEG_EVENT } from "../../constants/riftEvents";
import { sfx } from "../../services/audio";
import { runRates } from "../../store/meta";
import type { RiftEvent, RiftEventStage } from "../../types/riftEvent";
import { shareAt } from "../../utils/defenseClock";
import type { Rng } from "../../utils/rng";
import { bigFoeStands, type Defense } from "../adventure/defense";
import { showBanner } from "../banners";
import { coop } from "../coopHooks";
import { game } from "../state";
import { anvil } from "./anvil";
import { bounty } from "./bounty";
import { crystalRain } from "./crystalRain";
import { fallingStar } from "./fallingStar";
import { goldThief } from "./goldThief";
import { redHour, stillHour } from "./hours";
import { clearMoods } from "./moods";
import { riftStorm } from "./riftStorm";
import { twinRivals } from "./twinRivals";
import { warBanner } from "./warBanner";

export { bannerShelters, eventGold, eventPace } from "./moods";

const BANNER = 2.6;

const EVENTS: readonly RiftEvent[] = [
  fallingStar,
  goldThief,
  bounty,
  redHour,
  stillHour,
  crystalRain,
  riftStorm,
  warBanner,
  twinRivals,
  anvil,
];

let due: number[] = [];
let deck: RiftEvent[] = [];

function legTimes(from: number, to: number, random: Rng): number[] {
  const at = from + (to - from) * random.range(LEG_EVENT.from, LEG_EVENT.to);
  return random.chance(LEG_EVENT.chance) ? [shareAt(at)] : [];
}

export function resetEvents(run: Defense): void {
  clearMoods();
  const { leg, random } = run;
  deck = random.shuffle([...EVENTS]);
  if (coop() || leg?.quiet) {
    due = [];
    return;
  }
  due = leg
    ? legTimes(leg.from, leg.to, random)
    : EVENT_SHARES.slice(0, EVENT_USUAL + runRates().events)
        .map(([from, to]) => random.range(from, to))
        .sort((a, b) => a - b);
}

function stageOf(run: Defense): RiftEventStage {
  return {
    crystalX: run.crystal.x,
    width: run.field.width,
    level: run.band,
    range: (from, to) => run.random.range(from, to),
    chance: (share) => run.random.chance(share),
  };
}

export function updateEvents(run: Defense): void {
  if (!due.length || run.end || shareAt(run.elapsed) < due[0] || bigFoeStands(run) || run.bigFoeArriving) {
    return;
  }
  due = due.slice(1);
  const event = deck.shift();
  if (!event) {
    return;
  }
  showBanner(event.name, BANNER, "build");
  sfx.chime(4);
  game.fx.push(event.begin(stageOf(run)));
}
