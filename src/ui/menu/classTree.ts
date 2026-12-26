import { FACE_PIXELS } from "../../constants/portrait";
import { sfx } from "../../services/audio";
import {
  type Colours,
  chooseStartForm,
  coloursOpen,
  MASTERY_START,
  mastered,
  masteryRank,
  mayStartIn,
  startForm,
  wearColours,
  wornColours,
} from "../../store/mastery";
import type { CharacterDef } from "../../types/character";
import type { FormDef } from "../../types/form";
import { BASE_FORM } from "../../utils/forms";
import { MASTERY_TOP } from "../../utils/mastery";
import { el } from "../dom";
import { showPortrait } from "../portrait";
import { shakeNode } from "./shakeNode";

const HINT_MS = 1600;

export interface ClassTree {
  root: HTMLElement;
  nodes: HTMLElement[];
}

function masteryPips(rank: number): HTMLElement {
  const pips = el("span", "class-mastery");
  pips.setAttribute("aria-label", `Mastery ${rank}`);
  for (let i = 1; i <= MASTERY_TOP; i++) {
    pips.append(el("i", i <= rank ? "on" : ""));
  }
  return pips;
}

function node(c: CharacterDef, f: FormDef, focus: (f: FormDef) => void, locked: boolean): HTMLElement {
  const base = f.id === BASE_FORM;
  const box = el("div", "class-node");
  box.tabIndex = -1;
  box.dataset.nav = "";
  box.dataset.form = f.id;
  box.setAttribute("role", "button");
  box.style.setProperty("--class", f.look.accent);
  box.toggleAttribute("data-base", base);
  box.toggleAttribute("data-start", startForm(c.id) === f.id);
  box.toggleAttribute("data-mastered", mastered(c.id, f.id));
  const face = el("img", "class-face");
  face.alt = "";
  showPortrait(face, c.id, f.id, "face", FACE_PIXELS);
  const text = el("span", "class-text");
  text.append(el("b", "class-name", f.name), el("span", "class-blurb", f.blurb));
  const foot = el("span", "class-foot");
  foot.append(masteryPips(masteryRank(c.id, f.id)), el("span", "class-start", "Start"));
  box.append(face, text, foot);
  box.setAttribute("aria-label", `${f.name}, Mastery ${masteryRank(c.id, f.id)}`);
  box.addEventListener("focus", () => focus(f));
  box.addEventListener("pointerenter", () => focus(f));
  box.addEventListener("click", () => {
    if (locked) {
      sfx.denied();
      shakeNode(box);
      return;
    }
    if (!base && !mayStartIn(c.id, f.id)) {
      sfx.denied();
      shakeNode(box);
      box.dataset.hint = `Mastery ${MASTERY_START} to start here`;
      setTimeout(() => delete box.dataset.hint, HINT_MS);
      return;
    }
    chooseStartForm(c.id, base || startForm(c.id) === f.id ? null : f.id);
    sfx.learn();
    for (const other of box.parentElement?.querySelectorAll<HTMLElement>(".class-node") ?? []) {
      other.toggleAttribute("data-start", other.dataset.form === startForm(c.id));
    }
  });
  return box;
}

const COLOURS_NAME: Readonly<Record<Colours, string>> = { first: "First", master: "Master", grand: "Grand" };

function coloursRow(c: CharacterDef, wear: (f: FormDef) => void): HTMLElement | null {
  const [left, right] = c.forms.classes;
  const inCardOrder = [left, c.forms.base, right];
  const forms = inCardOrder.filter((f) => coloursOpen(c.id, f.id).length > 1);
  if (!forms.length) {
    return null;
  }
  const row = el("div", "class-colours");
  row.append(
    ...forms.map((f) => {
      const chip = el("button", "hero-job stage-mode");
      chip.type = "button";
      chip.dataset.nav = "";
      chip.style.setProperty("--job", f.look.accent);
      chip.style.setProperty("--card", String(inCardOrder.indexOf(f) + 1));
      chip.append(el("span", "class-colours-of", `${f.name}: `), `${COLOURS_NAME[wornColours(c.id, f.id)]} colours`);
      chip.addEventListener("focus", () => wear(f));
      chip.addEventListener("pointerenter", () => wear(f));
      chip.addEventListener("click", () => {
        chip.focus();
        const open = coloursOpen(c.id, f.id);
        wearColours(c.id, f.id, open[(open.indexOf(wornColours(c.id, f.id)) + 1) % open.length]);
      });
      return chip;
    }),
  );
  return row;
}

export function classTree(c: CharacterDef, focus: (f: FormDef) => void, locked: boolean): ClassTree {
  const root = el("div", "class-tree");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", `${c.name}'s classes`);
  const [left, right] = c.forms.classes;
  const nodes = [node(c, left, focus, locked), node(c, c.forms.base, focus, locked), node(c, right, focus, locked)];
  root.append(nodes[0], el("i", "class-link"), nodes[1], el("i", "class-link"), nodes[2]);
  const colours = coloursRow(c, focus);
  if (!colours) {
    return { root, nodes };
  }
  const box = el("div", "class-box");
  box.append(root, colours);
  return { root: box, nodes };
}
