import { SCRIPT } from "../../../constants/bossScript";
import type { StrikeMatter, StrikeZone } from "../../../types/bossFight";
import type { Color } from "../../../types/color";
import { clamp } from "../../../utils/math";
import { clampStageX } from "../../adventure";

export interface Column {
  x: number;
  at: number;
}

export interface CastZone {
  zone: StrikeZone;
  columns: readonly Column[];
}

/** one strike on its way: the lit floor, when each stretch of it erupts, and whom it caught */
export interface StrikeCast {
  zones: readonly CastZone[];
  wind: number;
  damage: number;
  matter: StrikeMatter;
  light: Color;
  t: number;
  ends: number;
  dropped: boolean;
  met: Set<number>;
  caught: boolean;
}

const onStage = (zone: StrikeZone): StrikeZone => ({
  ...zone,
  from: clampStageX(zone.from, SCRIPT.edge),
  to: clampStageX(zone.to, SCRIPT.edge),
});

const wide = (zone: StrikeZone): boolean => Math.abs(zone.to - zone.from) >= SCRIPT.shortest;

function columnsOf(zone: StrikeZone, wind: number): Column[] {
  const span = zone.to - zone.from;
  const count = Math.max(1, Math.round(Math.abs(span) / SCRIPT.column));
  return Array.from({ length: count }, (_, i) => {
    const u = (i + 0.5) / count;
    return { x: zone.from + span * u, at: wind + (zone.delay ?? 0) + (zone.ripple ?? 0) * u };
  });
}

export const zoneSeconds = (zone: StrikeZone): number => (zone.delay ?? 0) + (zone.ripple ?? 0);

export function makeCast(
  zones: readonly StrikeZone[],
  o: Pick<StrikeCast, "wind" | "damage" | "matter" | "light">,
): StrikeCast {
  const lit = zones.map(onStage).filter(wide);
  return {
    ...o,
    zones: lit.map((zone) => ({ zone, columns: columnsOf(zone, o.wind) })),
    t: 0,
    ends: o.wind + Math.max(0, ...lit.map(zoneSeconds)),
    dropped: false,
    met: new Set(),
    caught: false,
  };
}

/** how far x is from the nearest lit floor, 0 inside it */
export const gapTo = (cast: StrikeCast, x: number): number =>
  Math.min(
    ...cast.zones.map(({ zone }) => {
      const near = clamp(x, Math.min(zone.from, zone.to), Math.max(zone.from, zone.to));
      return Math.abs(x - near);
    }),
  );
