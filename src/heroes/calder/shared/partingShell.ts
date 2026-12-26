import { addObject, formRamp, strikeAround, tech } from "../../../combat";
import { hero } from "../../../game/state";
import { dust, shake } from "../../../game/world";
import { sfx } from "../../../services/audio";
import type { SpriteView } from "../../../types/stageView";
import { vfx } from "../../../vfx";

const FUSE = 0.45;
const SHELL = { radius: 30, wide: 2, power: 1.4, breaks: 0.5, push: 110, launch: -260 } as const;
const UP = 6;
const BLINK = 14;

function burst(x: number, floor: number): void {
  const deep = tech("ca_shell") > 1;
  const radius = SHELL.radius * (deep ? SHELL.wide : 1);
  const y = floor - UP * 2;
  strikeAround(
    x,
    y,
    radius,
    { power: SHELL.power, breaks: SHELL.breaks, push: SHELL.push, launch: deep ? SHELL.launch : undefined },
    { kind: "core", move: "partingShell" },
  );
  const ramp = formRamp();
  vfx({ kind: "book", book: "burstHeavy", x, y, ramp, size: radius * 2.1, life: 0.22 });
  vfx({ kind: "ring", x, y, ramp, radius, life: 0.24, bend: 0.6 });
  dust(x, floor, 6);
  shake(0.1, 1.8);
  sfx.boom();
}

export function dropShell(): void {
  if (tech("ca_shell") === 0) {
    return;
  }
  const { x, y } = hero;
  let left = FUSE;
  addObject({
    step(dt) {
      left -= dt;
      if (left <= 0) {
        burst(x, y);
      }
      return left > 0;
    },
    views: (): SpriteView[] => [
      {
        sheet: "calder/base",
        frame: "grenade",
        x,
        y: y - UP,
        face: 1,
        layer: "front",
        rim: Math.sin(left * BLINK * Math.PI) > 0 ? formRamp()[0] : formRamp()[2],
      },
    ],
  });
}
