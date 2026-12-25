import { STAMINA } from "../../constants/combat";
import { FLOW_TIERS } from "../../constants/hud";
import { LOW_HEALTH } from "../../constants/lowHealth";
import { VITAL_BAR } from "../../constants/vitals";
import { currentBuildStats } from "../../game/build/stats";
import { hero, progress } from "../../game/state";
import type { ShardKind } from "../../types/game";
import { flowMultiplier } from "../../utils/build";
import { changeGate } from "../changeGate";
import { byId, el } from "../dom";
import { replay } from "../replay";

const plate = byId("heroPlate");
const bars: Readonly<Record<ShardKind, HTMLElement>> = { heart: byId("hpBar"), mana: byId("mpBar") };
const hpFill = byId("hpFill");
const hpTrail = byId("hpTrail");
const hpText = byId("hpText");
const mpFill = byId("mpFill");
const dashPips = byId("dashPips");
const flow = byId("flow");
const flowMult = byId("flowMult");
const shards: Record<ShardKind, number> = { heart: -1, mana: -1 };
let lastHp = 0;

const percent = (share: number): string => `${Math.max(0, Math.min(1, share)) * 100}%`;

function updateSpan(kind: ShardKind, count: number): void {
  if (count === shards[kind]) return;
  const bar = bars[kind];
  const share = Math.min(1, count / VITAL_BAR.fullShards[kind]);
  bar.style.setProperty("--span", String(VITAL_BAR.start + (1 - VITAL_BAR.start) * share));
  if (shards[kind] >= 0 && count > shards[kind]) replay(bar, "grew");
  shards[kind] = count;
}

const healthChanged = changeGate();

function updateHealth(): void {
  const most = progress.stats.hp;
  const hp = Math.max(0, hero.hp);
  if (!healthChanged(Math.ceil(hp * 10), most)) return;
  hpFill.style.width = percent(hp / most);
  hpTrail.style.width = percent(hp / most);
  hpText.textContent = String(Math.ceil(hp));
  bars.heart.classList.toggle("healing", hp > lastHp);
  if (hp < lastHp - 1) replay(plate, "hurt");
  plate.classList.toggle("low", hp / most <= LOW_HEALTH.low);
  lastHp = hp;
}

const manaChanged = changeGate();

function updateMana(): void {
  const denied = hero.denied.mp > 0;
  if (!manaChanged(Math.round(hero.mp * 2), progress.stats.mp, denied)) return;
  mpFill.style.width = percent(hero.mp / progress.stats.mp);
  bars.mana.classList.toggle("empty", denied);
}

const dashChanged = changeGate();

function updateDash(): void {
  const count = Math.max(1, Math.floor(progress.stats.stamina / STAMINA.dashCost));
  const tired = hero.staminaFlash > 0;
  if (!dashChanged(count, Math.round(hero.stamina), tired)) return;
  while (dashPips.childElementCount < count) dashPips.append(el("i", ""));
  while (dashPips.childElementCount > count) dashPips.lastElementChild?.remove();
  [...dashPips.children].forEach((pip, i) => {
    const share = Math.max(0, Math.min(1, hero.stamina / STAMINA.dashCost - i));
    (pip as HTMLElement).style.setProperty("--share", String(share));
    pip.classList.toggle("on", share === 1);
  });
  dashPips.classList.toggle("empty", tired);
}

const flowChanged = changeGate();
let lastFlow = 0;

function updateFlow(): void {
  const stacks = Math.ceil(progress.build.flow);
  const cap = currentBuildStats().flowCap;
  if (!flowChanged(stacks, cap)) return;
  const share = stacks / cap;
  flow.dataset.tier = String(FLOW_TIERS.filter((from) => share >= from).length);
  flow.style.setProperty("--share", String(Math.min(1, share)));
  flowMult.textContent = `x${flowMultiplier(stacks).toFixed(1)}`;
  if (stacks > lastFlow) replay(flow, "pop");
  lastFlow = stacks;
}

export function updateVitals(): void {
  updateSpan("heart", progress.heartShards);
  updateSpan("mana", progress.manaShards);
  updateHealth();
  updateMana();
  updateDash();
  updateFlow();
}
