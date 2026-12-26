import { addObject, breakFoe, formRamp, type HeroObject, objectsTagged, tech } from "../../../combat";
import { addDecoy, type Decoy, removeDecoy } from "../../../game/decoys";
import { character, game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { SpriteView } from "../../../types/stageView";
import { sheetId } from "../../../utils/forms";
import { vfx } from "../../../vfx";

export const MIRAGE_TAG = "zafir-mirage";

const CHEST = 18;
const LURE_REACH = 90;
const FLICKER = { speed: 9, low: 0.42, high: 0.62 } as const;
const FADE_IN = 0.12;

export interface Mirage extends HeroObject {
  x: number;
  y: number;
  face: number;
  frame: string;
  left: number;
  age: number;
  lure: boolean;
  gone: boolean;
  end(): void;
}

export interface MirageLook {
  frame?: string;
  lure?: boolean;
  draws?: boolean;
  onStruck?: (mirage: Mirage, foe: Enemy | null) => void;
  onEnd?: (mirage: Mirage) => void;
}

export const mirages = (): Mirage[] => (objectsTagged(MIRAGE_TAG) as Mirage[]).filter((m) => !m.gone);

export const lures = (): Mirage[] => mirages().filter((m) => m.lure);

function fadeOut(m: Mirage): void {
  const ramp = formRamp();
  vfx({ kind: "book", book: "smoke", x: m.x, y: m.y - CHEST, ramp, size: 22, life: 0.2, alpha: 0.7 });
  vfx({
    kind: "ghost",
    life: 0.24,
    color: ramp[1],
    sprite: { sheet: sheetId(character, hero.form), frame: m.frame, x: m.x, y: m.y, face: m.face, dissolve: 0.4 },
  });
}

function mirageView(m: Mirage): SpriteView {
  const wave = (Math.sin(game.t * FLICKER.speed + m.x) + 1) / 2;
  const fade = Math.min(1, m.age / FADE_IN);
  return {
    sheet: sheetId(character, hero.form),
    frame: m.frame,
    x: m.x,
    y: m.y,
    face: m.face,
    alpha: (FLICKER.low + (FLICKER.high - FLICKER.low) * wave) * fade,
    tint: formRamp()[1],
    tintAmount: 0.45,
    rim: formRamp()[2],
    layer: "body",
  };
}

export function leaveMirage(x: number, y: number, face: number, seconds: number, look: MirageLook = {}): Mirage {
  let decoy: Decoy | null = null;
  const mirage: Mirage = {
    tag: MIRAGE_TAG,
    x,
    y,
    face,
    frame: look.frame ?? "mirage",
    left: seconds,
    age: 0,
    lure: look.lure ?? false,
    gone: false,
    end() {
      if (mirage.gone) {
        return;
      }
      mirage.gone = true;
      if (decoy) {
        removeDecoy(decoy);
      }
      fadeOut(mirage);
      look.onEnd?.(mirage);
    },
    step(dt) {
      mirage.age += dt;
      mirage.left -= dt;
      if (decoy) {
        decoy.x = mirage.x;
        decoy.y = mirage.y;
      }
      if (mirage.left <= 0) {
        mirage.end();
      }
      return !mirage.gone;
    },
    views: () => [mirageView(mirage)],
  };
  if (mirage.lure || look.draws) {
    decoy = {
      x,
      y,
      reach: LURE_REACH,
      struck(_damage, foe) {
        if (foe && tech("za_mirage") > 1) {
          breakFoe(foe, 1);
        }
        look.onStruck?.(mirage, foe);
        sfx.shatter(1.5);
        mirage.end();
      },
    };
    addDecoy(decoy);
  }
  vfx({ kind: "ghost", life: 0.2, color: formRamp()[0], sprite: { ...mirageView(mirage), alpha: 0.8 } });
  return addObject(mirage);
}

export function trimMirages(most: number): void {
  const standing = mirages();
  for (const m of standing.slice(0, Math.max(0, standing.length - most))) {
    m.end();
  }
}
