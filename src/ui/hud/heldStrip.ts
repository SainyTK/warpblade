import { form } from "../../combat";
import { character, progress } from "../../game/state";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { techniqueBadge } from "../techniqueBadge";

const strip = byId("buildStrip");
const changed = changeGate();

export function updateHeldStrip(): void {
  const held = Object.entries(progress.build.techniques);
  const accent = form().look.accent;
  if (!changed(character.id, accent, held.join())) {
    return;
  }
  const badges = held.flatMap(([id, rank]) => {
    const t = character.forms.techniques.find((d) => d.id === id);
    if (!t) {
      return [];
    }
    const badge = techniqueBadge(character.id, t, rank, accent);
    badge.title = t.name;
    return [badge];
  });
  strip.replaceChildren(...badges);
  strip.hidden = !badges.length;
}
