import { HUD_FACE_PIXELS } from "../../constants/hud";
import { isAdventure } from "../../game/adventure";
import { heroJob } from "../../game/hero/job";
import { character, progress } from "../../game/state";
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
  const job = heroJob();
  if (faceChanged(character.id, job)) {
    plate.style.setProperty("--accent", character.accent);
    showPortrait(face, character.id, job, "face", HUD_FACE_PIXELS);
  }
  if (!levelChanged(progress.level, progress.xp)) return;
  const need = xpToNext(progress.level, !isAdventure());
  xp.style.width = need ? `${(progress.xp / need) * 100}%` : "100%";
  level.textContent = String(progress.level);
  if (progress.level > lastLevel && lastLevel > 0) replay(plate, "leveled");
  lastLevel = progress.level;
}
