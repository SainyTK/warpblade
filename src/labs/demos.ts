import type { SpriteView, VfxBook, VfxCue } from "../types/stageView";
import { RAMPS } from "../vfx";
import { heroSheetIds } from "./heroSheets";
import type { Demo, DemoOptions } from "./types";

const BOOKS: readonly { book: VfxBook; size: number; angle?: number; lift?: number }[] = [
  { book: "crescent", size: 56 },
  { book: "crescentThin", size: 56 },
  { book: "uppercut", size: 50 },
  { book: "spin", size: 60 },
  { book: "thrust", size: 70, lift: 4 },
  { book: "cross", size: 48 },
  { book: "smash", size: 72, lift: -16 },
  { book: "burst", size: 46 },
  { book: "burstHeavy", size: 64 },
  { book: "shards", size: 50 },
  { book: "pillar", size: 40, lift: -16 },
  { book: "groundWave", size: 70, lift: -16 },
  { book: "smoke", size: 44 },
  { book: "dust", size: 50, lift: -16 },
  { book: "flame", size: 34, lift: -16 },
  { book: "lightning", size: 34, lift: -16 },
  { book: "petals", size: 50 },
  { book: "orb", size: 30 },
  { book: "rune", size: 56 },
  { book: "tornado", size: 44, lift: -16 },
  { book: "beam", size: 120, lift: 4 },
  { book: "muzzle", size: 34, lift: 4 },
];

const ahead = (o: DemoOptions, dx: number): number => o.x + dx * o.face;

const book = (o: DemoOptions, name: VfxBook, size: number, lift = 0, extra: Partial<VfxCue> = {}): VfxCue =>
  ({
    kind: "book",
    book: name,
    ramp: o.ramp,
    x: ahead(o, name === "thrust" || name === "beam" || name === "muzzle" ? 8 : 18),
    y: o.y - lift,
    face: o.face,
    size,
    ...extra,
  }) as VfxCue;

const arc = (
  o: DemoOptions,
  from: number,
  to: number,
  radius: number,
  width: number,
  extra: { squash?: number; life?: number; delay?: number; dx?: number } = {},
): VfxCue => ({
  kind: "arc",
  ramp: o.ramp,
  x: ahead(o, extra.dx ?? 4),
  y: o.y,
  face: o.face,
  from,
  to,
  radius,
  width,
  squash: extra.squash,
  life: extra.life,
  delay: extra.delay,
});

const sparks = (o: DemoOptions, count: number, spread: number, delay = 0): VfxCue => ({
  kind: "sparks",
  ramp: o.ramp,
  x: ahead(o, 22),
  y: o.y,
  face: o.face,
  count,
  angle: 10,
  spread,
  speed: 230,
  gravity: 260,
  delay,
});

const ring = (o: DemoOptions, radius: number, bend: number, delay = 0): VfxCue => ({
  kind: "ring",
  ramp: o.ramp,
  x: ahead(o, 22),
  y: o.y,
  radius,
  bend,
  delay,
});

const heroSprite = (o: DemoOptions, frame: string, extra: Partial<SpriteView> = {}): SpriteView[] => {
  const sheet = heroSheetIds()[0];
  return sheet ? [{ sheet, frame, x: o.x - 30 * o.face, y: o.y + 16, face: o.face, ...extra }] : [];
};

const bookDemos: Demo[] = [
  ...BOOKS.map((b) => ({
    group: "Books",
    name: b.book,
    period: 0.6,
    cues: (o: DemoOptions) => [book(o, b.book, b.size, b.lift ?? 0)],
  })),
  {
    group: "Books",
    name: "small cuts",
    period: 0.6,
    cues: (o) =>
      [20, 28, 36, 44].flatMap((size, i) => [
        { ...book(o, "crescentThin", size), x: ahead(o, 8 + i * 22), y: o.y - 34 } as VfxCue,
        { ...book(o, "crescent", size), x: ahead(o, 8 + i * 22), y: o.y } as VfxCue,
      ]),
  },
];

const arcDemos: Demo[] = (
  [
    { name: "overhead", period: 0.5, cues: (o) => [arc(o, 115, -55, 26, 12)] },
    { name: "rising", period: 0.5, cues: (o) => [arc(o, -70, 95, 24, 10)] },
    { name: "flat sweep", period: 0.5, cues: (o) => [arc(o, 165, 15, 36, 9, { squash: 0.42 })] },
    { name: "low sweep", period: 0.5, cues: (o) => [arc(o, -165, -15, 34, 8, { squash: 0.4 })] },
    { name: "spin", period: 0.6, cues: (o) => [arc(o, 0, 360, 28, 8, { squash: 0.5, life: 0.28, dx: 0 })] },
    { name: "jab", period: 0.4, cues: (o) => [arc(o, 35, -30, 32, 6, { life: 0.15 })] },
    { name: "heavy", period: 0.7, cues: (o) => [arc(o, 125, -85, 38, 20, { life: 0.25 })] },
    {
      name: "string of 4",
      period: 1,
      cues: (o) => [
        arc(o, 110, -50, 24, 9),
        arc(o, -60, 90, 24, 9, { delay: 0.14 }),
        arc(o, 160, 20, 32, 8, { squash: 0.45, delay: 0.28 }),
        arc(o, 130, -90, 36, 15, { delay: 0.44, life: 0.25 }),
      ],
    },
  ] as Omit<Demo, "group">[]
).map((d) => ({ ...d, group: "Arcs" }));

const otherDemos: Demo[] = [
  {
    group: "Strokes",
    name: "line thrust",
    period: 0.5,
    cues: (o) => [{ kind: "line", ramp: o.ramp, x: ahead(o, 6), y: o.y, toX: ahead(o, 80), toY: o.y - 2, width: 3.5 }],
  },
  {
    group: "Strokes",
    name: "line cuts",
    period: 0.6,
    cues: (o) => [
      { kind: "line", ramp: o.ramp, x: ahead(o, -10), y: o.y - 24, toX: ahead(o, 46), toY: o.y + 14, width: 2.5 },
      {
        kind: "line",
        ramp: o.ramp,
        x: ahead(o, -10),
        y: o.y + 14,
        toX: ahead(o, 46),
        toY: o.y - 24,
        width: 2.5,
        delay: 0.08,
      },
    ],
  },
  { group: "Strokes", name: "ring", period: 0.6, cues: (o) => [ring(o, 30, 0)] },
  { group: "Strokes", name: "ring bend", period: 0.7, cues: (o) => [ring(o, 46, 1)] },
  { group: "Strokes", name: "sparks hit", period: 0.5, cues: (o) => [sparks(o, 18, 70)] },
  { group: "Strokes", name: "sparks burst", period: 0.7, cues: (o) => [sparks(o, 48, 360)] },
  {
    group: "Post",
    name: "crush",
    period: 1,
    cues: (o) => [
      arc(o, 125, -85, 36, 16, { life: 0.22 }),
      book(o, "burstHeavy", 60, 0, { delay: 0.05 }),
      ring(o, 50, 1, 0.05),
      sparks(o, 30, 120, 0.05),
      { kind: "punch", x: ahead(o, 22), y: o.y, zoom: 0.08, life: 0.3, delay: 0.05 } as VfxCue,
    ],
  },
  {
    group: "Post",
    name: "execution",
    period: 1.4,
    cues: (o) => [
      { kind: "hush", life: 1, amount: 0.85 },
      { kind: "speedLines", x: ahead(o, 22), y: o.y, life: 0.45, color: 0xffffff },
      arc(o, 140, -100, 40, 18, { life: 0.25, delay: 0.3 }),
      { kind: "impactFrame", life: 0.1, delay: 0.38 },
      { kind: "punch", x: ahead(o, 22), y: o.y, zoom: 0.1, life: 0.35, delay: 0.38 } as VfxCue,
      ring(o, 60, 1, 0.38),
      book(o, "burstHeavy", 70, 0, { delay: 0.4 }),
    ],
  },
  {
    group: "Post",
    name: "punch",
    period: 0.6,
    cues: (o) => [{ kind: "punch", x: ahead(o, 22), y: o.y, zoom: 0.08, life: 0.3 }],
  },
  { group: "Post", name: "impact frame", period: 0.8, cues: () => [{ kind: "impactFrame", life: 0.12 }] },
  {
    group: "Post",
    name: "speed lines",
    period: 0.8,
    cues: (o) => [{ kind: "speedLines", x: ahead(o, 10), y: o.y, life: 0.6, color: 0xfff4e0 }],
  },
  {
    group: "Post",
    name: "hush",
    period: 1.4,
    cues: (o) => [{ kind: "hush", life: 1.2, amount: 0.9 }, arc(o, 115, -55, 26, 11, { delay: 0.4 })],
  },
  {
    group: "Strokes",
    name: "trail",
    period: 0.9,
    cues: () => [],
    stream: (o, t) => {
      const k = Math.min(1, t / 0.6);
      return [
        {
          kind: "trail",
          id: "lab-sword",
          ramp: o.ramp,
          x: o.x + (-20 + k * 110) * o.face,
          y: o.y - 30 * Math.sin(k * Math.PI),
          width: 6,
        },
      ];
    },
  },
  {
    group: "Post",
    name: "crowd",
    period: 0.8,
    cues: (o) => [
      arc(o, 120, -70, 30, 13, { life: 0.22 }),
      book(o, "burstHeavy", 56),
      book(o, "burst", 40),
      book(o, "cross", 40),
      ring(o, 40, 1),
      sparks(o, 30, 140),
    ],
  },
  {
    group: "Sprites",
    name: "hero",
    period: 1,
    cues: () => [],
    sprites: (o) => heroSprite(o, "idle1"),
  },
  {
    group: "Sprites",
    name: "rim",
    period: 1,
    cues: () => [],
    sprites: (o, t) => heroSprite(o, "idle1", { rim: t < 0.5 ? 0xffe48a : 0xff3b3b }),
  },
  {
    group: "Sprites",
    name: "dissolve",
    period: 1.2,
    cues: () => [],
    sprites: (o, t) => heroSprite(o, "land", { dissolve: Math.min(1, t / 1), rim: 0xbdf3ff }),
  },
  {
    group: "Sprites",
    name: "hurt tint",
    period: 0.6,
    cues: () => [],
    sprites: (o, t) => heroSprite(o, "evade", { tint: 0xffffff, tintAmount: t < 0.08 ? 0.9 : 0 }),
  },
  {
    group: "Sprites",
    name: "dash ghosts",
    period: 0.8,
    cues: (o) => {
      const at = (k: number): SpriteView[] => heroSprite({ ...o, x: o.x + (k * 20 - 70) * o.face }, "run2");
      return [0, 1, 2, 3].flatMap((k) =>
        at(k).map((sprite) => ({ kind: "ghost", sprite, life: 0.25 + k * 0.05, color: 0x45bff0 }) as VfxCue),
      );
    },
    sprites: (o, t) => heroSprite({ ...o, x: o.x + Math.min(1, t * 4) * 20 * o.face }, "run2"),
  },
];

export const DEMOS: readonly Demo[] = [...bookDemos, ...arcDemos, ...otherDemos];

export const RAMP_NAMES = Object.keys(RAMPS) as (keyof typeof RAMPS)[];
