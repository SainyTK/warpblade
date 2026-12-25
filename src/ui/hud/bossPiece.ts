import { ENEMIES } from "../../constants/enemies";
import { ENRAGE_WARNING_SECONDS } from "../../constants/hud";
import { bossBarView } from "../../game/bossFight";
import { game } from "../../game/state";
import { minutesSeconds } from "../../utils/runReport";
import { changeGate } from "../changeGate";
import { byId } from "../dom";

const boss = byId("boss");
const name = byId("bossName");
const enrage = byId("bossEnrage");
const fill = byId("bossFill");
const trail = byId("bossTrail");
const marks = byId("bossMarks");
const poise = byId("bossPoise");
const poiseFill = byId("bossPoiseFill");
const changed = changeGate();

function enrageText(left: number | null): string {
  if (left === null || left > ENRAGE_WARNING_SECONDS) return "";
  return left <= 0 ? "ENRAGED" : minutesSeconds(left);
}

export function updateBossPiece(): void {
  const leader = game.enemies.find((e) => e.rank !== "minion");
  const bar = leader ? bossBarView(leader) : null;
  const enraged = enrageText(bar?.enrageIn ?? null);
  const share = leader ? Math.max(0, leader.hp) / leader.max : 0;
  const poiseShare = Math.round((bar?.poise ?? 0) * 60) / 60;
  if (
    !changed(
      leader?.type,
      leader?.title,
      Math.ceil(share * 400),
      bar?.marks.join(),
      bar?.phase,
      bar?.shielded,
      poiseShare,
      bar?.broken,
      bar?.reeling,
      enraged,
    )
  )
    return;
  const entering = boss.hidden && !!leader;
  boss.hidden = !leader;
  if (!leader) return;
  if (entering) trail.style.width = "100%";
  name.textContent = (leader.title ?? ENEMIES[leader.type].name).toUpperCase();
  fill.style.width = `${share * 100}%`;
  trail.style.width = `${share * 100}%`;
  const phase = bar?.phase ?? 1;
  boss.classList.toggle("enraged", phase > 1);
  boss.classList.toggle("frenzied", phase > 2 || bar?.enrageIn === 0);
  boss.classList.toggle("shielded", !!bar?.shielded);
  poise.hidden = !bar;
  poise.classList.toggle("broken", !!bar?.broken);
  poise.classList.toggle("reeling", !!bar?.reeling);
  poiseFill.style.width = `${poiseShare * 100}%`;
  enrage.textContent = enraged;
  marks.replaceChildren(
    ...(bar?.marks ?? []).map((at) => {
      const mark = document.createElement("i");
      mark.style.left = `${at * 100}%`;
      return mark;
    }),
  );
}
