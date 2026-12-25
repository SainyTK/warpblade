import { REST as REST_ART } from "../../constants/buttonArt";
import { REST, TECHNIQUE_RANKS } from "../../constants/growth";
import { BUTTON_KEY, BUTTON_NAME, BUTTON_ORDER, TECHNIQUE_KEY } from "../../constants/input";
import type { Card } from "../../types/build";
import type { CharacterDef } from "../../types/character";
import type { FormDef } from "../../types/form";
import type { FormId } from "../../types/heroSheet";
import { formOf } from "../../utils/forms";
import { el } from "../dom";
import { ascensionIcon } from "../menu/formIcon";
import { pixelIconUrl } from "../pixelIconUrl";
import { portraitUrl } from "../portrait";
import { techniqueBadge } from "../techniqueBadge";
import { classFigure } from "./classFigure";

function shell(kind: Card["type"], index: number, accent: string): HTMLButtonElement {
  const card = el("button", "pick");
  card.type = "button";
  card.dataset.kind = kind;
  card.dataset.index = String(index);
  card.style.setProperty("--accent", accent);
  card.style.setProperty("--delay", `${index * 60}ms`);
  return card;
}

function rankPips(rank: number): HTMLElement {
  const pips = el("span", "pick-pips");
  for (let i = 0; i < TECHNIQUE_RANKS; i++) {
    pips.append(el("i", i < rank ? "on" : ""));
  }
  return pips;
}

function techniqueCard(c: CharacterDef, form: FormId, id: string, rank: number, index: number): HTMLButtonElement {
  const t = c.forms.techniques.find((d) => d.id === id);
  const accent = formOf(c, t?.form ?? form).look.accent;
  const card = shell("technique", index, accent);
  if (!t) {
    return card;
  }
  const head = el("span", "pick-head");
  head.append(
    el("kbd", "pick-key", TECHNIQUE_KEY[t.move]),
    el("span", "pick-target", t.target),
    el("span", "pick-rank", rank > 1 ? "Rank 2" : "New"),
  );
  const art = el("span", "pick-art");
  art.append(techniqueBadge(c.id, t, rank, accent));
  const body = el("span", "pick-body");
  body.append(el("span", "pick-name", t.name), rankPips(rank), el("span", "pick-text", t.ranks[rank - 1]));
  card.toggleAttribute("data-secret", !!t.secret);
  card.append(head, art, body);
  return card;
}

function restCard(index: number): HTMLButtonElement {
  const card = shell("rest", index, "var(--heal)");
  const art = el("span", "pick-art");
  const heart = el("img", "");
  heart.alt = "";
  heart.src = pixelIconUrl("rest", REST_ART.rows, REST_ART.colors);
  art.append(heart);
  const body = el("span", "pick-body");
  body.append(
    el("span", "pick-name", "Rest"),
    el("span", "pick-text", `HP +${Math.round(REST.hp * 100)}%, Energy filled.`),
  );
  card.append(el("span", "pick-head"), art, body);
  return card;
}

function buttonLines(f: FormDef, base: FormDef): HTMLElement {
  const list = el("dl", "pick-buttons");
  for (const b of BUTTON_ORDER) {
    if (f.buttons[b] === base.buttons[b]) {
      continue;
    }
    const key = el("dt", "");
    key.append(el("kbd", "", BUTTON_KEY[b]));
    key.title = BUTTON_NAME[b];
    list.append(key, el("dd", "", f.buttons[b]));
  }
  return list;
}

function classCard(c: CharacterDef, id: FormId, index: number): HTMLButtonElement {
  const f = formOf(c, id);
  const card = shell("class", index, f.look.accent);
  const art = el("span", "pick-portrait");
  const portrait = el("img", "");
  portrait.alt = "";
  portrait.src = portraitUrl(c.id, f.id) ?? "";
  art.append(portrait, classFigure(c.id, f.id));
  const body = el("span", "pick-body");
  body.append(el("span", "pick-name", f.name), el("span", "pick-text", f.blurb), buttonLines(f, c.forms.base));
  card.append(art, body);
  return card;
}

function ascensionCard(c: CharacterDef, id: string, index: number): HTMLButtonElement {
  const a = c.forms.ascensions.find((d) => d.id === id);
  const f = formOf(c, a?.form ?? c.forms.base.id);
  const card = shell("ascension", index, f.look.accent);
  if (!a) {
    return card;
  }
  const art = el("span", "pick-art");
  art.append(ascensionIcon(c.id, a.id, f.look.accent));
  const body = el("span", "pick-body");
  body.append(el("span", "pick-name", a.name), el("span", "pick-text", a.text));
  card.append(art, body);
  return card;
}

export function pickCard(c: CharacterDef, form: FormId, card: Card, index: number): HTMLButtonElement {
  if (card.type === "technique") {
    return techniqueCard(c, form, card.id, card.rank, index);
  }
  if (card.type === "class") {
    return classCard(c, card.id, index);
  }
  if (card.type === "ascension") {
    return ascensionCard(c, card.id, index);
  }
  return restCard(index);
}
