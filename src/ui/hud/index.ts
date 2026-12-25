import "./hud.css";
import { updateChestNotice } from "../chest/chestNotice";
import { updateBanner } from "./banner";
import { updateBossCard } from "./bossCard";
import { updateBossPiece } from "./bossPiece";
import { updateCrystalPiece } from "./crystalPiece";
import { updateHeldStrip } from "./heldStrip";
import { updateHeroFace } from "./heroFace";
import { updateHintLine } from "./hintLine";
import { updateHitCounter } from "./hitCounter";
import { updateSkillBar } from "./skillBar";
import { updateTally } from "./tally";
import { updateVitals } from "./vitals";

export { measureCrystalWatch } from "./crystalPiece";

export function updateHud(): void {
  updateHeroFace();
  updateVitals();
  updateSkillBar();
  updateHeldStrip();
  updateCrystalPiece();
  updateBossPiece();
  updateHintLine();
  updateTally();
  updateHitCounter();
  updateBossCard();
  updateChestNotice();
  updateBanner();
}
