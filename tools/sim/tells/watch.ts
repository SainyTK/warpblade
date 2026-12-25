import type { Game } from "../load.ts";

const STEPS_PER_SECOND = 120;
const EMPTY_GRACE = 1.2;

// biome-ignore lint/suspicious/noExplicitAny: a live foe from the game
type Foe = any;

interface TellSpan {
  color: "gold" | "red";
  from: number;
  to: number | null;
  blows: number;
  state: string;
}

export interface TellReport {
  foe: string;
  rank: string;
  tells: { gold: number; red: number };
  blows: number;
  /** the shortest time from a tell to its first blow, by colour, in seconds */
  lead: { gold: number | null; red: number | null };
  /** blows that came with no tell of their thrower */
  untold: number;
  /** tells that ended with no blow while the hero stood in reach */
  empty: number;
  /** blows whose colour did not match the tell they came under */
  miscoloured: number;
  /** the states of the first few faults, to find them in the kind's code */
  where: string[];
}

const round = (n: number | null): number | null => (n === null ? null : Math.round(n * 100) / 100);

function lowest(spans: readonly TellSpan[], leads: Map<TellSpan, number>, color: TellSpan["color"]): number | null {
  const found = spans.filter((s) => s.color === color && leads.has(s)).map((s) => leads.get(s) as number);
  return found.length ? Math.min(...found) : null;
}

/** play one foe against a hero that never moves or dies, and read every tell and every blow */
export function watchFoe(game: Game, foe: Foe, seconds: number, onStep: (t: number, share: number) => void): TellReport {
  const { state, step, combat } = game;
  const kit = combat.kit();
  const usual = kit.meets;
  const spans: TellSpan[] = [];
  const leads = new Map<TellSpan, number>();
  let open: TellSpan | null = null;
  let blows = 0;
  let untold = 0;
  let miscoloured = 0;
  const where = new Set<string>();
  const lastOf = (): TellSpan | null => open ?? spans.at(-1) ?? null;
  const stamps = new WeakMap<object, TellSpan | null>();
  let updating: object | null = null;
  const stampNew = (from: TellSpan | null): void => {
    for (const f of state.game.fx) {
      if (!stamps.has(f)) {
        stamps.set(f, from);
        wrap(f);
      }
    }
  };
  // biome-ignore lint/suspicious/noExplicitAny: a live effect from the game
  const wrap = (f: any): void => {
    const own = f.update.bind(f);
    f.update = (dt: number) => {
      const outer = updating;
      updating = f;
      try {
        return own(dt);
      } finally {
        updating = outer;
        stampNew(stamps.get(f) ?? null);
      }
    };
  };
  kit.meets = (blow: { foe: Foe; shot: boolean; red: boolean }) => {
    if (blow.foe !== foe) {
      return { kind: "stop" };
    }
    blows++;
    const now = state.game.t;
    const span = blow.shot && updating ? (stamps.get(updating) ?? null) : open;
    const fresh = span !== null && (blow.shot || span.to === null);
    if (!span || !fresh) {
      untold++;
      where.add(`untold ${blow.shot ? "shot" : "blow"} in ${foe.state}`);
      return { kind: "stop" };
    }
    span.blows++;
    if (!leads.has(span)) {
      leads.set(span, now - span.from);
      if (now - span.from < 0.5) {
        where.add(`${span.color} ${blow.shot ? "shot" : "blow"} ${(now - span.from).toFixed(2)}s ${span.state}>${foe.state}`);
      }
    }
    if (blow.red !== (span.color === "red")) {
      miscoloured++;
    }
    return { kind: "stop" };
  };
  try {
    const steps = seconds * STEPS_PER_SECOND;
    for (let i = 0; i < steps && foe.hp > 0; i++) {
      onStep(state.game.t, i / steps);
      state.hero.hp = state.progress.stats.hp;
      Object.assign(state.hero, { inv: 0, slip: 0 });
      step.stepGame();
      const tell = foe.duel.tell;
      if (open && tell !== open.color) {
        open.to = state.game.t;
        open = null;
      }
      if (tell && !open) {
        open = { color: tell, from: state.game.t, to: null, blows: 0, state: foe.state };
        spans.push(open);
      }
      stampNew(lastOf());
    }
  } finally {
    kit.meets = usual;
  }
  const end = state.game.t;
  const closed = spans.filter((s) => (s.to ?? end) + EMPTY_GRACE <= end);
  return {
    foe: foe.type,
    rank: foe.rank,
    tells: {
      gold: spans.filter((s) => s.color === "gold").length,
      red: spans.filter((s) => s.color === "red").length,
    },
    blows,
    lead: { gold: round(lowest(spans, leads, "gold")), red: round(lowest(spans, leads, "red")) },
    untold,
    empty: closed.filter((s) => s.blows === 0).length,
    miscoloured,
    where: [...where, ...closed.filter((s) => s.blows === 0).map((s) => `empty ${s.color} ${s.state}`)].slice(0, 6),
  };
}
