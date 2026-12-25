import { WARP } from "../../constants/combat";
import { SLOT_KEYS } from "../../constants/hud";
import { SPELL_ICONS, WARP_ICON } from "../../constants/spellIcons";
import { canPaySpell, DRILL_WARP_LABEL, drillSession, rechargeLeft, spellRecharge } from "../../drill";
import { isArtSpell, knownSpells } from "../../game/arts";
import { character, hero } from "../../game/state";
import type { DrillSpell, Session } from "../../types/drill";
import { byId, el } from "../dom";
import { updateChargedSlot } from "./chargedSlot";
import { showSkillName } from "./skillName";
import { createSlot, type Slot } from "./slot";

const box = byId("abilityTabs");
const warp = createSlot(byId("warpTab"));

let built = "";
let slots: { spell: DrillSpell; slot: Slot }[] = [];
let selected = "";
let castDenials = 0;
let warpDenials = 0;

const iconOf = (spell: DrillSpell): string =>
  isArtSpell(spell) ? `art_${spell.id}` : (SPELL_ICONS[character.id]?.[spell.id] ?? character.sourceIcons.abilities);

function build(spells: readonly DrillSpell[]): void {
  slots = spells.map((spell) => {
    const root = el("span", "el slot ability");
    root.style.setProperty("--tint", `#${spell.color.toString(16).padStart(6, "0")}`);
    const slot = createSlot(root);
    slot.face(iconOf(spell), spell.name);
    return { spell, slot };
  });
  box.replaceChildren(...slots.map(({ slot }) => slot.root));
}

function updateSpells({ profile, fighter: { spellBook } }: Session): void {
  const spells = knownSpells(profile);
  const key = `${character.id}:${spells.map(({ id, damage }) => `${id}${damage}`).join()}`;
  if (key !== built) build(spells);
  const fresh = built.split(":")[0] !== character.id;
  built = key;
  const at = slots.findIndex(({ spell }) => spell.id === spellBook.selected.id);
  slots.forEach(({ spell, slot }, i) => {
    const recharge = spellRecharge(spellBook, spell);
    slot.mark("on", i === at);
    slot.mark("poor", !canPaySpell(spell));
    slot.key(i === at ? SLOT_KEYS.cast : i === (at + 1) % slots.length ? SLOT_KEYS.cycle : "");
    slot.recharge(rechargeLeft(recharge), recharge.remaining);
  });
  if (spellBook.selected.id !== selected && !fresh) showSkillName(spellBook.selected.name, slots[at]?.slot.root);
  selected = spellBook.selected.id;
  const denials = Math.max(hero.denied.cast, hero.denied.mp);
  if (denials > castDenials) slots[at]?.slot.jolt();
  castDenials = denials;
}

function updateWarp({ fighter }: Session): void {
  warp.face(WARP_ICON, DRILL_WARP_LABEL);
  warp.key(SLOT_KEYS.warp);
  warp.recharge(Math.min(1, fighter.warpReadyIn / WARP.cooldown), fighter.warpReadyIn);
  if (hero.denied.warp > warpDenials) warp.jolt();
  warpDenials = hero.denied.warp;
}

export function updateSkillBar(): void {
  const session = drillSession();
  if (!session) return;
  updateWarp(session);
  updateSpells(session);
  updateChargedSlot(session);
}
