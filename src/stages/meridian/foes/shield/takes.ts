import type { EnemyKind } from "../../../../game/enemies/kinds/kind";
import { shielded } from "./store";

const SHIELD_SHARE = 0.35;

function behindShield(kind: EnemyKind): EnemyKind {
  return {
    ...kind,
    takes(e, damage, loud) {
      const own = kind.takes?.(e, damage, loud) ?? damage;
      return shielded(e) ? own * SHIELD_SHARE : own;
    },
  };
}

export function shieldKinds<K extends string>(kinds: Readonly<Record<K, EnemyKind>>): Record<K, EnemyKind> {
  const entries = Object.entries(kinds) as [K, EnemyKind][];
  return Object.fromEntries(entries.map(([id, kind]) => [id, behindShield(kind)])) as Record<K, EnemyKind>;
}
