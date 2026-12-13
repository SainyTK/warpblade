import { STAMINA } from "../constants/combat";
import { ENEMIES } from "../constants/enemies";
import { ULT_LEVELS } from "../constants/ultimate";
import { STAGE_WAVES } from "../constants/waves";
import { canPayTier, drillSession, payableTier, rechargeLeft, usesDrill } from "../drill";
import { isAdventure, stageStatus as stageLine } from "../game/adventure";
import { bossBarView, bossCardView } from "../game/bossFight";
import { canAffordUlt, ultRecharge } from "../game/hero/ultimate";
import { character, game, hero, progress } from "../game/state";
import { isTraining } from "../game/training";
import { inRoom, roomView } from "../store/coop";
import { xpToNext } from "../utils/progression";
import { minutesSeconds } from "../utils/runReport";
import { updateAbilityTabs } from "./abilityTabs";
import { placeBanner } from "./bannerPlace";
import { updateBossCard } from "./bossCard";
import { updateBuildStrip } from "./buildStrip";
import { updateChestNotice } from "./chest/chestNotice";
import { updateCoinCount } from "./coinCount";
import { updateCrystalWatch } from "./crystalWatch";
import { byId } from "./dom";
import { updateFlowBar } from "./flowBar";
import { updateHeroMeter } from "./heroMeter";
import { updateHitCounter } from "./hitCounter";
import { createRechargeTab } from "./rechargeTab";
import { updateVitalBars } from "./vitalBars";
import { updateWarpTab } from "./warpTab";

const hp = byId("hpFill");
const mp = byId("mpFill");
const mpBar = byId("mpBar");
const stamina = byId("stFill");
const staminaBar = byId("stBar");
const xp = byId("xpFill");
const level = byId("level");
const chain = byId("chain");
const stageStatus = byId("wave");
const downCount = byId("downCount");
const ultRow = byId("ultName").parentElement as HTMLElement;
const ultTab = createRechargeTab(ultRow);
let ultDenied = 0;
const ultName = byId("ultName");
const ultPips = byId("ultPips");
const boss = byId("boss");
const bossName = byId("bossName");
const bossFill = byId("bossFill");
const bossMarks = byId("bossMarks");
const bossEnrage = byId("bossEnrage");
const bossPoise = byId("bossPoise");
const bossPoiseFill = byId("bossPoiseFill");
const banner = byId("banner");
let last = "";

const pips = (n: number, lit: (i: number) => boolean): string =>
  Array.from({ length: n }, (_, i) => `<i class="${lit(i) ? "on" : ""}"></i>`).join("");

const ENRAGE_WARNING = 30;

function enrageText(left: number | null): string {
  if (left === null || left > ENRAGE_WARNING) return "";
  return left <= 0 ? "ENRAGED" : minutesSeconds(left);
}

/** sync the HTML overlay with the game, touching the DOM only when something shown has changed */
export function updateHud(): void {
  updateAbilityTabs();
  updateHeroMeter();
  updateFlowBar();
  updateHitCounter();
  updateBuildStrip();
  updateWarpTab();
  updateCoinCount();
  updateVitalBars();
  updateBossCard();
  updateCrystalWatch();
  updateChestNotice();
  const session = usesDrill() ? drillSession() : undefined;
  const drill = session !== undefined;
  const fighter = session?.fighter;
  const tier = session && (fighter?.skillCast?.tier ?? payableTier(session.profile, fighter?.chargeHeldFor ?? 0));
  const ultimateName = drill ? (tier?.name ?? "Charged skill") : character.special.name;
  ultTab.update(fighter ? rechargeLeft(fighter.chargeRecharge) : ultRecharge());
  if (hero.denied.ult > ultDenied) ultTab.jolt();
  ultDenied = hero.denied.ult;
  const leader = game.enemies.find((e) => e.rank !== "minion");
  const bar = leader ? bossBarView(leader) : null;
  const status = isTraining()
    ? "TRAINING GROUND"
    : isAdventure()
      ? stageLine().toUpperCase()
      : inRoom()
        ? roomView().status.toUpperCase()
        : game.wave > 0
          ? `STAGE ${game.stage}  WAVE ${game.wave}/${STAGE_WAVES}`
          : "";
  const time = minutesSeconds(game.clock);
  const affordable = session
    ? (tier?.level ??
      (session.fighter.chargeRecharge.remaining > 0 ? 0 : session.profile.tiers.filter(canPayTier).length))
    : hero.ultCd > 0
      ? 0
      : ULT_LEVELS.filter((_, i) => canAffordUlt(i + 1)).length;
  const comboLimit = session
    ? Object.values(session.profile.strikes).filter((strike) => strike.next !== null).length + 1
    : progress.comboLimit;
  const key = [
    Math.round(hero.hp),
    Math.round(hero.mp),
    progress.stats.hp,
    progress.stats.mp,
    hero.denied.mp > 0,
    Math.round(hero.stamina),
    progress.stats.stamina,
    hero.staminaFlash > 0,
    progress.level,
    progress.xp,
    comboLimit,
    hero.chain,
    ultimateName,
    affordable,
    status,
    game.kills,
    time,
    leader?.type,
    leader ? Math.ceil(leader.hp) : -1,
    bar?.marks.join(":"),
    bar?.phase,
    bar?.shielded,
    bar ? Math.round(bar.poise * 40) : -1,
    bar?.broken,
    bar?.reeling,
    bar?.enrageIn === null || bar?.enrageIn === undefined ? -1 : Math.ceil(bar.enrageIn),
    game.banner.text,
    game.banner.time > 0,
  ].join();
  if (key === last) return;
  last = key;
  hp.style.width = `${(hero.hp / progress.stats.hp) * 100}%`;
  mp.style.width = `${(hero.mp / progress.stats.mp) * 100}%`;
  mpBar.classList.toggle("empty", hero.denied.mp > 0);
  stamina.style.width = `${(hero.stamina / progress.stats.stamina) * 100}%`;
  staminaBar.classList.toggle("empty", hero.staminaFlash > 0);
  staminaBar.style.setProperty("--dash-share", `${(STAMINA.dashCost / progress.stats.stamina) * 100}%`);
  const need = xpToNext(progress.level, !isAdventure());
  xp.style.width = need ? `${(progress.xp / need) * 100}%` : "100%";
  level.textContent = `LV ${progress.level}`;
  chain.innerHTML = pips(comboLimit, (i) => i < hero.chain);
  stageStatus.textContent = isAdventure() ? status : `${status}  ${time}`;
  downCount.textContent = `${game.kills} DOWN`;
  ultName.textContent = ultimateName.toUpperCase();
  ultPips.innerHTML = pips(session ? session.profile.tiers.length : ULT_LEVELS.length, (i) => i < affordable);
  boss.hidden = !leader;
  if (leader) {
    bossName.textContent = (leader.title ?? ENEMIES[leader.type].name).toUpperCase();
    bossFill.style.width = `${(Math.max(0, leader.hp) / leader.max) * 100}%`;
  }
  boss.classList.toggle("enraged", (bar?.phase ?? 1) > 1);
  boss.classList.toggle("frenzied", (bar?.phase ?? 1) > 2 || bar?.enrageIn === 0);
  bossPoise.hidden = !bar;
  bossPoise.classList.toggle("broken", !!bar?.broken);
  bossPoise.classList.toggle("reeling", !!bar?.reeling);
  bossPoiseFill.style.width = `${(bar?.poise ?? 0) * 100}%`;
  bossEnrage.textContent = enrageText(bar?.enrageIn ?? null);
  boss.classList.toggle("shielded", !!bar?.shielded);
  bossMarks.innerHTML = (bar?.marks ?? []).map((m) => `<i style="left:${m * 100}%"></i>`).join("");
  const bannerShown = game.banner.time > 0 && !bossCardView();
  const bannerFresh = !banner.classList.contains("show") || banner.textContent !== game.banner.text;
  banner.textContent = game.banner.text;
  if (bannerShown && bannerFresh) placeBanner(banner);
  banner.classList.toggle("show", bannerShown);
}
