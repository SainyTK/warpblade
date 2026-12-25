import { place } from "../../engine/frame";
import { createSlash } from "../../game/effects/slash";
import type { DrillStrikeId, Session } from "../../types/drill";
import type { Effect, SlashShape } from "../../types/effect";
import { swordElementRamp } from "./swordEffects";

const SWING = { sweep: 0.042, hold: 0.035, trail: 0.14 } as const;

function slashShape({ profile, modifiers }: Session, kind: DrillStrikeId | "warp"): SlashShape {
  if (kind === "warp") {
    return profile.warpSlash;
  }
  const { arc, reach } = profile.strikes[kind];
  return { ...SWING, ...arc, R: reach * modifiers.strikeReach - arc.cx };
}

function behindShape({ profile, modifiers }: Session, kind: DrillStrikeId | "warp"): SlashShape | null {
  const behind = kind === "warp" ? undefined : profile.strikes[kind].behind;
  return behind?.arc ? { ...SWING, ...behind.arc, R: behind.reach * modifiers.strikeReach - behind.arc.cx } : null;
}

const OPENING_AGE = 0.018;

export function createSlashView() {
  let active: Effect[] = [];
  return {
    step(session: Session, dt: number): void {
      active = active.filter((effect) => effect.update(dt));
      const release = session.releasedStrike;
      if (release) {
        const { x, y, face, kind, element } = release;
        const colored = (shape: SlashShape): SlashShape =>
          element ? { ...shape, ramp: swordElementRamp(element) } : shape;
        const behind = behindShape(session, kind);
        const released = [createSlash(x, y, face, colored(slashShape(session, kind)))];
        if (behind) {
          released.push(createSlash(x, y, -face, colored(behind)));
        }
        for (const effect of released) {
          effect.update(OPENING_AGE);
          active.push(effect);
        }
      }
    },
    draw(): void {
      for (const effect of active) {
        effect.draw();
      }
      place();
    },
  };
}
