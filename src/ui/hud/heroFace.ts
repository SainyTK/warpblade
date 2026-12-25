import { form } from "../../combat";
import { FACE_PIXELS } from "../../constants/portrait";
import { character, hero, progress } from "../../game/state";
import { mastered } from "../../store/mastery";
import { xpToNext } from "../../utils/progression";
import { changeGate } from "../changeGate";
import { byId } from "../dom";
import { showPortrait } from "../portrait";
import { replay } from "../replay";

const plate = byId("heroPlate");
const face = byId<HTMLImageElement>("heroFace");
const level = byId("level");
const xp = byId("xpFill");
const faceChanged = changeGate();
const levelChanged = changeGate();
let lastLevel = 0;

export function updateHeroFace(): void {
  if (faceChanged(character.id, hero.form)) {
    plate.style.setProperty("--accent", form().look.accent);
    plate.classList.toggle("mastered", mastered(character.id, hero.form));
    showPortrait(face, character.id, hero.form, "face", FACE_PIXELS);
  }
  if (!levelChanged(progress.level, progress.xp)) {
    return;
  }
  const need = xpToNext(progress.level);
  xp.style.width = need ? `${(progress.xp / need) * 100}%` : "100%";
  level.textContent = String(progress.level);
  if (progress.level > lastLevel && lastLevel > 0) {
    replay(plate, "leveled");
  }
  lastLevel = progress.level;
}
