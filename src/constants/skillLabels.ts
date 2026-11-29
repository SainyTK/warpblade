import type { SkillKind, SkillRisk, SkillRole } from "../types/skill";

export const KIND_LABEL: Record<SkillKind, string> = {
  attack: "Attack",
  movement: "Movement",
  spell: "Spell",
  dot: "Over time",
  summon: "Summon",
  passive: "Passive",
  ultimate: "Ultimate",
};
export const RISK_LABEL: Record<SkillRisk, string> = { easy: "Easy", timed: "Timed", precise: "Precise" };
export const ROLE_LABEL: Record<SkillRole, string> = { crowd: "Crowd", boss: "Boss", air: "Air", survival: "Survival" };
/** the kind line of a boon card */
export const BOON_KIND = "Boon";
export const ART_KIND = "Rift Art";
export const MASTERY_KIND = "Mastery";
export const CHARGE_KIND = "Charged skill";
export const ATTUNEMENT_KIND = "Attunement";
