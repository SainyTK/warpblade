import { el } from "../dom";
import type { CardFace } from "./cardFace";
import { figureText } from "./figureText";
import { iconUrl } from "./icons/iconImage";
import { levelPips } from "./levelPips";

function image(id: string, cls: string): HTMLImageElement {
  const img = el("img", cls);
  img.alt = "";
  img.width = 32;
  img.height = 32;
  img.src = iconUrl(id);
  return img;
}

function header(face: CardFace): HTMLElement {
  const bar = el("span", "pick-head");
  if (face.element) bar.append(image(`el_${face.element}`, "pick-element"));
  bar.append(el("span", "pick-kind", face.kindLabel));
  if (face.role) bar.append(el("span", "pick-role", face.role));
  return bar;
}

function rankRow(face: CardFace): HTMLElement {
  const row = el("span", "pick-rank");
  row.append(el("span", "", face.rank === 1 ? "NEW" : `RANK ${face.rank}`));
  row.append(levelPips(face.ranks, face.rank - 1, true));
  row.classList.toggle("new", face.rank === 1);
  return row;
}

export function pickCard(face: CardFace, index: number): HTMLButtonElement {
  const card = el("button", "pick");
  card.type = "button";
  card.dataset.index = String(index);
  card.dataset.branch = face.branch;
  if (face.kind) card.dataset.kind = face.kind;
  card.style.setProperty("--delay", `${index * 40}ms`);
  const frame = el("span", "pick-icon");
  frame.append(image(face.icon, ""));
  const body = el("span", "pick-body");
  body.append(el("span", "pick-name", face.name));
  if (face.ranks) body.append(rankRow(face));
  if (face.figure) body.append(figureText("pick-figure", face.figure));
  if (face.text) body.append(figureText("pick-text", face.text));
  if (face.notes.length) {
    const notes = el("span", "pick-notes");
    notes.append(...face.notes.map((note) => el("span", `pick-note pick-${note.tone}`, note.text)));
    body.append(notes);
  }
  const key = el("kbd", "pick-key", String(index + 1));
  key.setAttribute("aria-hidden", "true");
  card.append(header(face), frame, body, key);
  return card;
}
