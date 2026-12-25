import { BUST_PIXELS } from "../../constants/portrait";
import { chosenJob } from "../../store/jobs";
import { armoryBonus } from "../../store/meta";
import { heroUnlock, heroUnlocked, isSkillOpen } from "../../store/unlocks";
import type { CharacterDef } from "../../types/character";
import type { Stats } from "../../types/stats";
import { jobBlurb, jobTitle } from "../../utils/jobs";
import { computeStats } from "../../utils/stats";
import { el } from "../dom";
import { showPortrait } from "../portrait";
import { type HeroLock, heroLock } from "./heroLock";
import { heroPortrait } from "./heroPortrait";
import { jobRow } from "./jobRow";

/** each stat as a share of this, for the bars; full is about the strongest hero with every Armory level bought */
const STAT_BARS: readonly { label: string; value: (s: Stats) => number; full: number }[] = [
  { label: "HP", value: (s) => s.hp, full: 180 },
  { label: "Attack", value: (s) => s.ad, full: 18 },
  { label: "Magic", value: (s) => s.ap, full: 15 },
  { label: "MP", value: (s) => s.mp, full: 150 },
  { label: "Speed", value: (s) => s.move * s.aspd, full: 1.15 },
];

const share = (value: number, full: number): string => `${Math.round(Math.min(1, value / full) * 100)}%`;

/** the hero's own stats at level 1, and in a lighter part what the Armory adds, which every hero gets alike */
function statBars(c: CharacterDef): HTMLElement {
  const list = el("dl", "hero-stats");
  const own = computeStats(c, 1);
  const bought = computeStats(c, 1, [], armoryBonus());
  for (const s of STAT_BARS) {
    const row = el("div", "");
    const bar = el("dd", "hero-bar");
    const fill = el("span", "");
    fill.style.width = share(s.value(own), s.full);
    const extra = el("i", "");
    extra.style.width = share(s.value(bought), s.full);
    bar.append(extra, fill);
    row.append(el("dt", "", s.label), bar);
    list.append(row);
  }
  return list;
}

/** what the hero brings to a run besides stats: their special, and how many of their skills the cards can deal */
function traits(c: CharacterDef): HTMLElement {
  const box = el("p", "hero-traits");
  const open = c.skills.filter((s) => isSkillOpen(s.id)).length;
  box.append(el("span", "", `Ultimate: ${c.special.name}`), el("span", "", `Skills: ${open} of ${c.skills.length}`));
  return box;
}

export interface HeroPage {
  root: HTMLElement;
  /** the padlock with the goal or the price, for a hero still to unlock */
  lock: HeroLock | null;
  /** the job row's entry, for a hero with jobs */
  jobs: HTMLElement | null;
}

function heroArt(c: CharacterDef): { root: HTMLElement; wear: (job: string | null) => void } {
  const root = el("div", "hero-art");
  const bust = el("img", "hero-bust");
  bust.alt = "";
  const figure = el("img", "hero-figure");
  root.append(bust, figure);
  return {
    root,
    wear(job) {
      showPortrait(bust, c.id, job, "bust", BUST_PIXELS);
      figure.src = heroPortrait(c, job);
      figure.alt = `${c.name}, ${jobTitle(c, job).toLowerCase()}`;
    },
  };
}

export function heroPage(c: CharacterDef, changed: (job: string | null) => void): HeroPage {
  const root = el("section", "hero-page");
  root.style.setProperty("--accent", c.accent);
  const art = heroArt(c);
  const info = el("div", "hero-info");
  const title = el("span", "hero-title");
  const blurb = el("p", "hero-blurb");
  const wear = (job: string | null): void => {
    art.wear(job);
    title.textContent = jobTitle(c, job);
    blurb.textContent = jobBlurb(c, job);
  };
  wear(chosenJob(c.id));
  info.append(el("strong", "hero-name", c.name), title, blurb, statBars(c));
  const row = c.jobs?.length
    ? jobRow(c, (job) => {
        wear(job);
        changed(job);
      })
    : null;
  if (row) info.append(row.root);
  info.append(traits(c));
  root.append(art.root, info);
  const jobs = row?.entry ?? null;
  const def = heroUnlock(c.id);
  if (!def || heroUnlocked(c.id)) return { root, lock: null, jobs };
  root.dataset.locked = "";
  const lock = heroLock(def);
  info.append(lock.root);
  return { root, lock, jobs };
}
