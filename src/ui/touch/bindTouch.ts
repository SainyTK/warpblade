import { drillSession, payableTier, usesDrill } from "../../drill";
import "./touch.css";
import { HAPTIC_MS } from "../../constants/touch";
import { hero } from "../../game/state";
import { haptics } from "../../services/haptics";
import type { DrillSpell } from "../../types/drill";
import type { TouchButtonAction } from "../../types/touch";
import { touchUnit } from "../../utils/touchReach";
import { byId } from "../dom";
import { iconUrl } from "../skills/icons/iconImage";
import { spellIcon } from "../skills/spellIcon";
import { bindButtons } from "./bindButtons";
import { bindStick } from "./bindStick";
import { buildController } from "./buildController";
import { buttonLook } from "./buttonLook";
import type { TouchController } from "./controller";
import { drawButtonFace } from "./drawButtonFace";
import { touchIcon } from "./icons";
import { guardPage, ownTouches } from "./ownTouches";
import { selectionKey, touchSelection } from "./selection";
import { dropAll } from "./touchInput";
import { isTouchMode, watchTouchMode } from "./touchMode";

/** cooldown wedges are redrawn in steps this fine */
const COOLDOWN_STEPS = 48;

interface Bound {
  ctl: TouchController;
  pressed: () => ReadonlySet<TouchButtonAction>;
  reset: () => void;
  faces: string[];
  shown: boolean;
  chargeLevel: number;
}
let bound: Bound | null = null;

const unitFor = (): number => touchUnit(innerWidth, innerHeight);

/** build the on-screen controller in #touch and start reading touches */
export function bindTouch(): void {
  const ctl = buildController(byId("touch"));
  let unit = unitFor();
  const resize = () => {
    unit = unitFor();
    ctl.root.style.setProperty("--px", String(unit));
  };
  resize();
  addEventListener("resize", resize);
  ownTouches(ctl.stickZone);
  ownTouches(ctl.buttonZone);
  const resetStick = bindStick(ctl, () => unit);
  const buttons = bindButtons(ctl);
  const reset = () => {
    resetStick();
    buttons.reset();
    dropAll();
  };
  watchTouchMode();
  guardPage(reset);
  bound = {
    ctl,
    pressed: buttons.pressed,
    reset,
    faces: ctl.buttons.map(() => ""),
    shown: false,
    chargeLevel: 0,
  };
}

function showSpellArt(art: HTMLImageElement, spell: DrillSpell | undefined, ready: boolean): void {
  art.hidden = !spell;
  if (!spell) return;
  const icon = spellIcon(spell);
  if (art.dataset.icon !== icon) {
    art.dataset.icon = icon;
    art.src = iconUrl(icon);
  }
  if (art.classList.contains("dim") === ready) art.classList.toggle("dim", !ready);
}

/** show the controller for touch play while `fighting` (no menu or pick open), and keep the button faces in step */
export function syncTouch(fighting: boolean): void {
  if (!bound) return;
  const b = bound;
  const show = fighting && isTouchMode();
  if (show !== b.shown) {
    b.shown = show;
    b.ctl.root.hidden = !show;
    document.documentElement.classList.toggle("touch-play", show);
    if (!show) b.reset();
  }
  if (!show) return;
  const session = usesDrill() ? drillSession() : undefined;
  const drill = session !== undefined;
  const level = session
    ? (payableTier(session.profile, session.fighter.chargeHeldFor ?? 0)?.level ?? 0)
    : hero.state === "charge"
      ? hero.chargeLevel
      : 0;
  if (level > b.chargeLevel) haptics.pulse(HAPTIC_MS.chargeLevel);
  b.chargeLevel = level;
  const pressed = b.pressed();
  const selection = touchSelection();
  b.ctl.buttons.forEach((button, i) => {
    const { action } = button.spec;
    const charge = drill ? action === "attack" : action === "ultimate";
    const look = buttonLook(button.spec, pressed.has(action));
    look.cooldown = Math.ceil(look.cooldown * COOLDOWN_STEPS) / COOLDOWN_STEPS;
    const spell = action === "cast" ? session?.fighter.spellBook.selected : undefined;
    showSpellArt(button.art, spell, look.ready && look.cooldown === 0);
    const key = `${selectionKey(selection)}|${drill}|${charge}|${Object.values(look).join("|")}`;
    if (key === b.faces[i]) return;
    b.faces[i] = key;
    drawButtonFace(button.face, look, spell ? null : touchIcon(action, selection, drill), charge);
  });
}
