import { MASTERY_REWARDS } from "../../constants/masteryRewards";
import { CHARACTERS } from "../../heroes/roster";
import type { MasteryGain } from "../../types/mastery";
import { formOf } from "../../utils/forms";
import { MASTERY_TOP, rankOfPoints, rankSpan } from "../../utils/mastery";
import { el } from "../dom";
import { goalBar } from "../menu/goalBar";

export function masteryGain(gain: MasteryGain): HTMLElement {
  const hero = CHARACTERS.find((c) => c.id === gain.hero) ?? CHARACTERS[0];
  const f = formOf(hero, gain.form);
  const rank = rankOfPoints(gain.after);
  const rose = rank > rankOfPoints(gain.before);
  const box = el("div", "run-mastery");
  box.style.setProperty("--accent", f.look.accent);
  const head = el("p", "run-mastery-head");
  head.append(el("b", "", f.name), el("span", rose ? "run-mastery-up" : "", `Mastery ${rank}`));
  box.append(head);
  const span = rankSpan(gain.after);
  if (span.to === null || rank >= MASTERY_TOP) {
    return box;
  }
  const gained = Math.min(gain.gained, gain.after - span.from);
  box.append(goalBar(gain.after - span.from, span.to - span.from, gained));
  box.append(el("p", "run-mastery-next", `Mastery ${rank + 1}: ${MASTERY_REWARDS[rank + 1]}`));
  return box;
}
