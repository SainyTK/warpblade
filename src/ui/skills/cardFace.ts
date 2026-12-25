import { BOONS } from "../../constants/boons";
import { ELEMENTS } from "../../constants/elements";
import { ATTUNEMENT, CHARGE_RANK, SKILL_RANKS } from "../../constants/growth";
import { FUSION_RANK, FUSIONS } from "../../constants/resonance";
import { ART_KIND, ATTUNEMENT_KIND, BOON_KIND, CHARGE_KIND, KIND_LABEL, ROLE_LABEL } from "../../constants/skillLabels";
import { ARTS } from "../../stages/arts";
import { knowsFusion, knowsRecipe } from "../../store/unlocks";
import type { Build, Card } from "../../types/build";
import type { ArtId, ElementId } from "../../types/campaign";
import type { CharacterDef } from "../../types/character";
import type { SkillDef } from "../../types/skill";
import { artLevelText } from "../../utils/artText";
import { type CardLine, leadingFigures, plainCardText, rankCardLine } from "../../utils/cardLine";
import { pactAt, rateFigure } from "../../utils/pacts";
import { resonanceRanks, resonanceStep } from "../../utils/resonance";
import { rankLines, skillOf, skillRank } from "../../utils/skills";
import { artOr, skillIcon } from "./icons/iconImage";

export interface CardNote {
  text: string;
  tone: "evolution" | "fusion" | "drain" | "regen" | "power";
}

export interface CardFace extends CardLine {
  branch: string;
  kind?: string;
  kindLabel: string;
  element?: ElementId;
  icon: string;
  name: string;
  rank: number;
  ranks: number;
  role?: string;
  notes: CardNote[];
}

const ART_MAX_LEVEL = 5;

function fusionNotes(element: ElementId, gain: number, c: CharacterDef, build: Build): CardNote[] {
  const ranks = resonanceRanks(build, c, ARTS);
  const before = ranks[element];
  if (before >= FUSION_RANK || before + gain < FUSION_RANK) return [];
  return FUSIONS.filter(({ pair }) => pair.some((id, i) => id === element && ranks[pair[1 - i]] >= FUSION_RANK)).map(
    (fusion) => ({ text: `Fusion: ${knowsFusion(fusion.id) ? fusion.name : "???"}`, tone: "fusion" }),
  );
}

const percent = (share: number): string => `${share > 0 ? "+" : "-"}${Math.round(Math.abs(share) * 100)}%`;

const rateNote = (label: string, rate: number): CardNote => ({
  text: `${rate < 0 ? "Drains" : "Regains"} ${rateFigure(rate)} ${label}/s`,
  tone: rate < 0 ? "drain" : "regen",
});

function pactNotes(def: SkillDef, level: number): CardNote[] {
  const { hp, mp, power } = pactAt(def.pact, level);
  const notes: CardNote[] = [];
  if (power) notes.push({ text: `${percent(power)} power`, tone: power > 0 ? "power" : "drain" });
  if (hp) notes.push(rateNote("HP", hp));
  if (mp) notes.push(rateNote("MP", mp));
  return notes;
}

const evolutionNote = (text: string): CardNote => ({ text, tone: "evolution" });

function evolutionNotes(c: CharacterDef, def: SkillDef, build: Build): CardNote[] {
  const partner = skillOf(c, def.evolution.partner);
  if (partner && knowsRecipe(def.id)) {
    if (build.skills[partner.id]) return [evolutionNote(`Evolves with ${partner.name}`)];
  } else if (partner && c.skills.some((s) => s !== def && build.skills[s.id] && s.element === partner.element)) {
    return [evolutionNote(`Evolves with a ${ELEMENTS[partner.element].name} skill`)];
  }
  const helped = c.skills.find((s) => s.evolution.partner === def.id && build.skills[s.id] && knowsRecipe(s.id));
  return helped ? [evolutionNote(`Evolves ${helped.name}`)] : [];
}

function skillFace(c: CharacterDef, id: string, level: number, build: Build): CardFace {
  const def = skillOf(c, id);
  if (!def) throw new Error(`No skill ${id} for ${c.name}`);
  const held = build.skills[id] ?? 0;
  const line = level === 1 ? { figure: "", text: plainCardText(def.text) } : rankCardLine(rankLines(def, held, level));
  return {
    ...line,
    branch: def.element,
    kind: def.kind,
    kindLabel: KIND_LABEL[def.kind],
    element: def.element,
    icon: skillIcon(id, false),
    name: def.name,
    rank: skillRank(level),
    ranks: SKILL_RANKS,
    role: ROLE_LABEL[def.roles[0]],
    notes: [
      ...pactNotes(def, level),
      ...evolutionNotes(c, def, build),
      ...fusionNotes(def.element, level - held, c, build),
    ],
  };
}

function artFace(c: CharacterDef, id: ArtId, level: number, build: Build): CardFace {
  const art = ARTS[id];
  return {
    branch: art.element,
    kindLabel: ART_KIND,
    element: art.element,
    icon: `art_${id}`,
    name: art.name,
    rank: level,
    ranks: ART_MAX_LEVEL,
    figure: leadingFigures(artLevelText(art, level)),
    text: "",
    notes: fusionNotes(art.element, 2, c, build),
  };
}

const percentOf = (share: number): string => `${Math.round(share * 100)}%`;

function chargeFace(c: CharacterDef, level: number): CardFace {
  const ultimate = c.skills.find((s) => s.kind === "ultimate");
  return {
    branch: ultimate?.element ?? "boon",
    kindLabel: CHARGE_KIND,
    icon: artOr("deeper_charge", ultimate ? skillIcon(ultimate.id, false) : BOONS[0].id),
    name: "Deeper Charge",
    rank: level,
    ranks: CHARGE_RANK.ranks,
    figure: `Damage +${percentOf(CHARGE_RANK.damage)}, charge ${percentOf(CHARGE_RANK.chargeRate)} faster`,
    text: "",
    notes: [],
  };
}

function attunementFace(c: CharacterDef, element: ElementId, level: number, build: Build): CardFace {
  const { name } = ELEMENTS[element];
  const before = resonanceRanks(build, c, ARTS)[element];
  const step = resonanceStep(element, before, before + ATTUNEMENT.resonance);
  return {
    branch: element,
    kindLabel: ATTUNEMENT_KIND,
    element,
    icon: `el_${element}`,
    name: `${name} ${ATTUNEMENT_KIND}`,
    rank: level,
    ranks: ATTUNEMENT.levels,
    figure: `${step.charAt(0).toUpperCase()}${step.slice(1)}`,
    text: "",
    notes: fusionNotes(element, ATTUNEMENT.resonance, c, build),
  };
}

export function cardFace(c: CharacterDef, card: Card, build: Build): CardFace {
  if (card.type === "skill") return skillFace(c, card.id, card.level, build);
  if (card.type === "art") return artFace(c, card.id, card.level, build);
  if (card.type === "charge") return chargeFace(c, card.level);
  if (card.type === "attunement") return attunementFace(c, card.id, card.level, build);
  const boon = BOONS.find((b) => b.id === card.id) ?? BOONS[0];
  return {
    branch: "boon",
    kindLabel: BOON_KIND,
    icon: boon.id,
    name: boon.name,
    rank: 0,
    ranks: 0,
    figure: "",
    text: boon.text,
    notes: [],
  };
}
