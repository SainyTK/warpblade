import "./hud.css";
import { updateChestNotice } from "../chest/chestNotice";
import { updateBanner } from "./banner";
import { updateBossCard } from "./bossCard";
import { updateBossPiece } from "./bossPiece";
import { updateButtonRow } from "./buttonRow";
import { updateCrystalPiece } from "./crystalPiece";
import { updateGauge } from "./gauge";
import { updateHeldStrip } from "./heldStrip";
import { updateHeroFace } from "./heroFace";
import { updateHintLine } from "./hintLine";
import { updateHitCounter } from "./hitCounter";
import { updateRank } from "./rank";
import { updateTally } from "./tally";
import { updateVitals } from "./vitals";

export { measureCrystalWatch } from "./crystalPiece";

export function updateHud(): void {
  updateHeroFace();
  updateVitals();
  updateGauge();
  updateButtonRow();
  updateHeldStrip();
  updateCrystalPiece();
  updateBossPiece();
  updateHintLine();
  updateTally();
  updateHitCounter();
  updateRank();
  updateBossCard();
  updateChestNotice();
  updateBanner();
}
