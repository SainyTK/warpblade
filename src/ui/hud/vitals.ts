import { LOW_HEALTH } from "../../constants/lowHealth";
import { VITAL_BAR } from "../../constants/vitals";
import { EVADES } from "../../constants/walk";
import { hero, progress } from "../../game/state";
import type { ShardKind } from "../../types/game";
import { changeGate } from "../changeGate";
import { byId, el } from "../dom";
import { replay } from "../replay";

const plate = byId("heroPlate");
const bars: Readonly<Record<ShardKind, HTMLElement>> = { heart: byId("hpBar"), mana: byId("energyBar") };
const hpFill = byId("hpFill");
const hpTrail = byId("hpTrail");
const hpText = byId("hpText");
const energyFill = byId("energyFill");
const evadePips = byId("evadePips");
const shards: Record<ShardKind, number> = { heart: -1, mana: -1 };
let lastHp = 0;

const percent = (share: number): string => `${Math.max(0, Math.min(1, share)) * 100}%`;

function updateSpan(kind: ShardKind, count: number): void {
  if (count === shards[kind]) {
    return;
  }
  const bar = bars[kind];
  const share = Math.min(1, count / VITAL_BAR.fullShards[kind]);
  bar.style.setProperty("--span", String(VITAL_BAR.start + (1 - VITAL_BAR.start) * share));
  if (shards[kind] >= 0 && count > shards[kind]) {
    replay(bar, "grew");
  }
  shards[kind] = count;
}

const healthChanged = changeGate();

function updateHealth(): void {
  const most = progress.stats.hp;
  const hp = Math.max(0, hero.hp);
  if (!healthChanged(Math.ceil(hp * 10), most)) {
    return;
  }
  hpFill.style.width = percent(hp / most);
  hpTrail.style.width = percent(hp / most);
  hpText.textContent = String(Math.ceil(hp));
  bars.heart.classList.toggle("healing", hp > lastHp);
  if (hp < lastHp - 1) {
    replay(plate, "hurt");
  }
  plate.classList.toggle("low", hp / most <= LOW_HEALTH.low);
  lastHp = hp;
}

const energyChanged = changeGate();

function updateEnergy(): void {
  const denied = hero.denied.energy > 0;
  if (!energyChanged(Math.round(hero.energy * 2), progress.stats.energy, denied)) {
    return;
  }
  energyFill.style.width = percent(hero.energy / progress.stats.energy);
  bars.mana.classList.toggle("empty", denied);
}

const evadeChanged = changeGate();

function updateEvades(): void {
  const coming = hero.evades < EVADES.most ? 1 - Math.max(0, hero.evadeIn) / EVADES.every : 0;
  if (!evadeChanged(hero.evades, Math.round(coming * 12))) {
    return;
  }
  while (evadePips.childElementCount < EVADES.most) {
    evadePips.append(el("i", ""));
  }
  [...evadePips.children].forEach((pip, i) => {
    const share = i < hero.evades ? 1 : i === hero.evades ? coming : 0;
    (pip as HTMLElement).style.setProperty("--share", String(share));
    pip.classList.toggle("on", share === 1);
  });
}

export function updateVitals(): void {
  updateSpan("heart", progress.heartShards);
  updateSpan("mana", progress.manaShards);
  updateHealth();
  updateEnergy();
  updateEvades();
}
