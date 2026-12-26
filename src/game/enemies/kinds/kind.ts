import type { HitMaterial } from "../../../types/audio";
import type { CalloutWord } from "../../../types/callout";
import type { Color } from "../../../types/color";
import type { Tell } from "../../../types/duel";
import type { Enemy, EnemyState } from "../../../types/enemy";
import type { SpriteImage } from "../../../types/sprite";
import type { Box } from "../../../types/world";

export type KindRole = "fighter" | "guard" | "brute" | "flyer" | "caster";

export type AttackColor = Tell | "count";

export interface FoeDuel {
  role: KindRole;
  attacks: Partial<Record<EnemyState, AttackColor>>;
  pick?(e: Enemy): AttackColor | null;
  breakBar?: number;
}

/**
 * Everything the game needs to know about one kind of foe besides its numbers in ENEMIES: how it moves, how it looks,
 * where it can be hit and how it comes through a rift. Each kind lives in its own file under kinds/.
 */
export interface EnemyKind {
  /** a flyer floats with (x, y) at its body center; a walker stands with (x, y) at its feet on the floor */
  flies: boolean;
  /** the box Kael's blows and spells hit, and that hurts Kael on contact where the kind does that */
  box(e: Enemy): Box;
  /** where hits, glows and lightning arcs aim */
  center(e: Enemy): [number, number];
  /** the state it starts in and goes back to after a stun */
  rest: EnemyState;
  /** seconds before its first attack */
  firstCooldown(): number;
  /** the rift it comes through: its height, the spawn height, and the rift's center height for that spawn */
  rift: { height: number; y(): number; riftY(y: number): number };
  /** one step of its own behavior, already slowed by status effects (ts is that slow, 0 to 1) */
  update(e: Enemy, dt: number, ts: number): void;
  /** its sprite this frame, with its feet (or center, for flyers) at the sprite's origin */
  draw(e: Enemy, t: number): SpriteImage;
  duel: FoeDuel;
  /** the soft glow around it and the eye flare while it winds up */
  glow: { radius: number; color: Color; eyeY: number };
  /** the glow's radius right now, for a foe whose glow grows over the fight; left out, glow.radius */
  glowRadius?(e: Enemy): number;
  /** the glow's color right now, for a foe whose glow dims or heats; left out, glow.color */
  glowColor?(e: Enemy): Color;
  /** blocks frontal sword blows while in its rest state, from this wave on */
  guardFrom?: number;
  /** true while this foe may raise its guard; left out, always */
  guarding?(e: Enemy): boolean;
  /** slips away from swings while in its rest state, like a wisp */
  evades?: boolean;
  /**
   * the damage a hit of `dmg` does to this foe right now; `loud` is a hit of the hero's own that is not damage over
   * time. Left out, all of it.
   */
  takes?(e: Enemy, dmg: number, loud: boolean): number;
  /** true while nothing can knock it down: a stun that lands then is dropped */
  steady?(e: Enemy): boolean;
  /** settles it as a stun wears off: true when it carried on with its own move; left out or false, it goes back to its rest state */
  afterStun?(e: Enemy): boolean;
  /** true while it holds a set stance: blows do not stagger it, a stagger it was in ends, and it guards as it does in its rest state */
  stance?(e: Enemy): boolean;
  /** true while a boss fight's signature move must wait: neither its telegraph starts nor its cast lands */
  holdsSignature?(e: Enemy): boolean;
  /** true while a boss fight's next signature must wait to start once its countdown is due; the countdown still runs */
  delaysSignature?(e: Enemy): boolean;
  /** a tint of its own state over its sprite, such as a cooled body; a hit's flash, a freeze or a slow field tints over it */
  tint?(e: Enemy): { color: Color; amount: number } | null;
  callout?(e: Enemy): CalloutWord | null;
  /** MP orbs it drops, when not the rank's usual count */
  orbs?: number;
  /** chance of a heal orb, when not the usual 6% */
  heartChance?: number;
  material?: HitMaterial;
  artClips?(e: Enemy): readonly string[];
  artVariant?(e: Enemy): string | null;
  artState?(e: Enemy): EnemyState;
  artAge?(e: Enemy): number;
  /** reshapes the atlas frame chosen for it in code, such as a slump and a cooled body over the painted art */
  artShape?(e: Enemy, frame: SpriteImage): SpriteImage;
}
