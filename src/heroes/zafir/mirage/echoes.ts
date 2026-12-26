import { ascended, own, strike, strikeAround, tech } from "../../../combat";
import { enemyCenter } from "../../../game/enemies/enemy";
import { game, hero } from "../../../game/state";
import { sfx } from "../../../services/audio";
import type { Enemy } from "../../../types/enemy";
import type { MoveRun } from "../../../types/moves";
import type { Box } from "../../../types/world";
import { approach } from "../../../utils/math";
import { WORLD_TAG } from "../shared/blows";
import { leaveMirage, type Mirage, mirages, trimMirages } from "../shared/mirage";
import { momentumPower } from "../shared/momentum";
import { flungShare } from "../shared/whirl";
import { cutBack, facesDraw } from "./faces";
import { type FinaleState, finaleReady } from "./finale";
import { endWithBlow, runOut } from "./glass";
import { later } from "./later";
import { slashFrom } from "./look";

const ECHO = {
  seconds: 4,
  most: 4,
  legion: 6,
  share: 0.7,
  delay: 0.1,
  chest: 18,
  whirlEvery: 0.12,
  whirlRadius: 34,
  whirlPower: 0.6,
  drift: 70,
  spinPower: 0.3,
  spinRadius: 30,
  pull: 12,
} as const;
const KICK_BOX: Box = [-2, -42, 40, -2];
const FLING_BOX: Box = [-6, -46, 52, 4];
const POWER = { kick: 2, fling: 2.6 } as const;
const FLING_BREAKS = 2;

const most = (): number => (ascended("za_mir_legion") ? ECHO.legion : ECHO.most);

const echoSeconds = (): number => ECHO.seconds * (tech("za_mir_echo") > 0 ? 1.5 : 1);

const boxAt = (m: Mirage, [x0, y0, x1, y1]: Box): Box =>
  m.face > 0 ? [m.x + x0, m.y + y0, m.x + x1, m.y + y1] : [m.x - x1, m.y + y0, m.x - x0, m.y + y1];

export function leaveEcho(
  x: number,
  y: number,
  face: number,
  frame: string,
  onStruck?: (mirage: Mirage, foe: Enemy | null) => void,
): Mirage {
  const lure = onStruck !== undefined;
  const echo = leaveMirage(x, y, face, lure ? echoSeconds() * 0.75 : echoSeconds(), {
    frame,
    lure,
    draws: facesDraw(),
    onStruck(mirage, foe) {
      cutBack(mirage, foe);
      onStruck?.(mirage, foe);
    },
    onEnd: runOut,
  });
  trimMirages(most());
  return echo;
}

function act(m: Mirage, frame: string, flash: () => void): void {
  m.frame = frame;
  later(ECHO.delay, () => {
    if (!m.gone) {
      flash();
    }
  });
}

export function echoKick(run: MoveRun): void {
  const finale = finaleReady();
  own<FinaleState>().finale = finale ? run : null;
  const keep = finale || tech("za_mir_kick") > 1;
  for (const m of mirages()) {
    act(m, "kickB", () => {
      slashFrom(m, 30, 160, -30, 14);
      strike(
        boxAt(m, KICK_BOX),
        {
          power: POWER.kick * ECHO.share * momentumPower(),
          breaks: 1,
          push: 70,
          pull: tech("za_mir_kick") > 0 ? ECHO.pull : undefined,
          tag: WORLD_TAG,
        },
        { kind: "heavy", move: "echo", fromX: m.x },
      );
      if (!keep) {
        endWithBlow(m);
      }
    });
  }
  sfx.swingHeavy(1.2);
}

export function echoFling(): void {
  const breaks = 1 + Math.round(FLING_BREAKS * flungShare()) + (tech("za_mir_whirl") > 1 ? 1 : 0);
  for (const m of mirages()) {
    act(m, "flingB", () => {
      slashFrom(m, 46, 150, -70, 20);
      strike(
        boxAt(m, FLING_BOX),
        { power: POWER.fling * ECHO.share * (0.6 + 0.9 * flungShare()), breaks, push: 160, tag: WORLD_TAG },
        { kind: "heavy", move: "echo", fromX: m.x },
      );
      endWithBlow(m);
    });
  }
}

const WHIRL_FRAMES = ["whirl1", "whirl2", "whirl3", "whirl4"] as const;

export interface EchoBeat {
  echoBeat: number;
}

export function echoWhirl(dt: number, beat: EchoBeat): void {
  beat.echoBeat -= dt;
  for (const m of mirages()) {
    m.left = Math.max(m.left, 0.5);
    m.frame = WHIRL_FRAMES[Math.floor(game.t / 0.06) % WHIRL_FRAMES.length];
    if (tech("za_mir_whirl") > 0) {
      m.x = approach(m.x, hero.x, ECHO.drift * dt);
    }
  }
  if (beat.echoBeat > 0) {
    return;
  }
  beat.echoBeat = ECHO.whirlEvery;
  for (const m of mirages()) {
    strikeAround(
      m.x,
      m.y - ECHO.chest,
      ECHO.whirlRadius,
      { power: ECHO.whirlPower * momentumPower(), breaks: 0.08, weight: "light", pull: 0, tag: WORLD_TAG },
      { kind: "heavy", move: "echo" },
    );
    slashFrom(m, ECHO.whirlRadius, game.t * 900, game.t * 900 + 200, 8);
  }
}

export function echoSpins(): void {
  if (!ascended("za_mir_legion")) {
    return;
  }
  for (const m of mirages()) {
    slashFrom(m, ECHO.spinRadius, 200, -160, 9);
    strikeAround(
      m.x,
      m.y - ECHO.chest,
      ECHO.spinRadius,
      { power: ECHO.spinPower * momentumPower(), push: 20, tag: WORLD_TAG },
      { kind: "light", move: "echo" },
    );
  }
}

export function hallOfMirrors(): void {
  const near = [...game.enemies]
    .filter((e) => e.hp > 0)
    .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))
    .slice(0, ECHO.most);
  const spots =
    tech("za_mir_hall") > 1 && near.length
      ? near.map((e) => {
          const [cx] = enemyCenter(e);
          const side = Math.sign(hero.x - cx) || 1;
          return { x: cx + side * 22, face: -side };
        })
      : [-80, -40, 40, 80].map((dx) => ({ x: hero.x + dx, face: -Math.sign(dx) }));
  for (const { x, face } of spots) {
    const m = leaveEcho(x, hero.y, face, "mirage", () => undefined);
    if (tech("za_mir_hall") > 0) {
      slashFrom(m, 30, 200, -160, 12);
      strikeAround(
        m.x,
        m.y - ECHO.chest,
        30,
        { power: 1.2, breaks: 0.5, tag: WORLD_TAG },
        { kind: "skill", move: "hall" },
      );
    }
  }
  sfx.chime();
}
