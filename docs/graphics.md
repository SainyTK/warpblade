# Graphics and frame cost

How Warpblade draws a frame, what each layer is for, and what a frame may cost.
Read this before changing how anything looks.

## The frame

The stage is 320 x 180 art pixels and the frame is 640 x 360 image pixels (`RES = 2` in `src/constants/stage.ts`).
Game positions, hitboxes and effect coordinates are in art pixels.
Everything is drawn in software into two buffers in `src/engine/frame.ts`.
The color buffer holds one opaque color per image pixel.
The light buffer holds additive light per art pixel.
`composite` adds the light to the color through a curve: dim light adds one for one, and stacked light eases toward a cap well short of white (`TONE_MOST`).
Light alone never turns a dark pixel white, so outlines under a burst stay readable, and stacking more glow on one spot adds little.
Put the brightest part of an effect in the color buffer as pixels, and use light for the bloom around it.

Drawing order is in `src/scene/renderScene.ts`: the world's layers from far to near, ambient light, hero effects behind, foe effects behind, shadows, foes, the crystal's outline when a foe stands over it, heroes, the hero layer (hero effects in front, skills, particles and flaring lights), the thrown sword, pickups, the crystal ward, weather, mist, the foreground shapes, numbers, foe effects in front, and the STAGGERED and REELING callouts over big foes.
Foe effects are every effect a foe's own update or a foe effect spawns (`src/game/foeFx.ts`): telegraphs, floor rings, pillars, spikes and projectiles.
They draw last, so no hero effect, particle or number ever covers them.

## The world's layers

A stage's picture is five layers that scroll at their own speeds (`DEPTH` and `SCROLL_SHARE` in `src/constants/depth.ts`): sky, far, mid, near and floor, with a sixth, the foreground, that passes in front of the fight.
Each layer is a strip `PLATE_W` (640) art pixels wide, twice the screen, so the picture never mirrors itself.
The sky, far and mid layers never wrap: `scrollWorld` in `src/scene/world/scroll.ts` slows them on a wide field so the camera always runs out before the strip does.
The near, floor and foreground layers wrap every 640 art pixels, so whatever is painted across their edge must meet itself there.
Layers move by whole image pixels, so nothing shimmers.

`buildWorld` in `src/scene/world/build.ts` paints the depths one after another, each over the ones behind it, and cuts each strip out as the pixels that changed.
So behind every tower the ridge and the sky are really painted, and no layer has holes.
It yields between steps, and `src/scene/scenery.ts` runs one step every few simulation steps, so a change of look never stops the game.
A strip keeps the runs of its opaque pixels for each row, and `src/scene/world/compose.ts` copies only those, long runs as whole rows.

`src/scene/background.ts` paints the shared scene part by part in art pixels and notes each pixel's layer (`LAYER` in `src/scene/plate.ts`): sky, celestial, ridge, tower, ground, slab, prop.
`developPlate` turns that picture into the full detail plate: Scale2x half steps on slopes and curves, sky bands dithered on the image grid, haze on the ridge and towers toward the horizon color, and weathering on stone.
An era then paints fine detail on the plate through `SceneDef.detail`, with a `PlatePaint` that can hold a write to chosen layers and says how near the pass goes (`paint.upTo`).
Each part of the detail draws from its own `stream`, so a part looks the same in every pass.
A scene with `solid: true` (the foundry, the glacier, the skyway, the blight and the archive) paints every pixel itself: its detail is called once for each depth and paints only what stands there.

What a scene adds to its layers (`src/scene/eras/sceneDef.ts`):

- `towers`: the silhouettes of the mid layer, from `src/scene/towerPlaces.ts` (broken, worn, spire, battlement or shell roofs).
- `near`: the layer right behind the fight, painted alone on a clear sheet. Keep it low in contrast so foes stand out against it.
- `front`: dark shapes along the top and bottom edges. Rows between `FOREGROUND.bandTop` and `bandBottom` are cleared when the strip is built, so a foreground shape can never cover a fighter or a foe's warning.
- `ledge` and `ground`: the stage's own material for its ledges (`src/scene/ledge`, painted once to a sprite) and its floor (`src/scene/grounds.ts`).
- `live`: called right after a layer is drawn, already placed to scroll with it. Lightning, waterfalls, fog and light shafts drawn there pass behind every nearer layer.
- `danger`: the hue the whole picture leans toward as the boss comes near.

`src/scene/cutout` is the kit for near and front shapes: boxes, curves, trees, reeds, crystals, chains, gears and mushrooms, with one light from the upper right and haze at the foot.
`src/scene/fog.ts` draws drifting fog banks and light shafts.

A stage has four looks over its five minutes (`LOOKS` in `src/constants/depth.ts`), from its calm start to full danger a little before the boss.
A new look dissolves in over the old one in a Bayer pattern.
The world beyond the stage (`src/scene/backdrop.ts`) carries the same wide plate on past both edges without its slabs and braziers, so the sun or moon shows only once.
Above the stage the sky rises out of the stage's top rows and fades into the era's top sky band.
Anything that does not move belongs in a layer, where it costs nothing more per frame.

## Sprites

Heroes and foes are built from parts each time they are drawn, on a `detailCanvas` at image pixel detail (`src/engine/sprite.ts`).
Every hero is drawn on the shared rig (`src/rig/`) from a pose and the hero's skin (`docs/hero-module.md`, "The look").
A foe keeps its picture for about a thirtieth of a second of game time (`src/scene/foeSprites.ts`), and redraws at once when its state changes.
A foe's draw function must not change game state, spawn particles or read the play generator `rng`.
The game keeps two seeded generators in `src/game/state.ts`.
`rng` is for play only: AI choices, cooldowns, spawns, hit and crit chances, drops, pickups and level-up cards.
`fxRng` is for every draw whose value only reaches the picture: particle spawns, the screen shake, light flicker, afterimage and damage number jitter, and effect fields that only `draw()` reads.
So adding, removing or repainting an effect never changes a fight, and the screen's frame rate never changes what a foe does.
`npm run lint` forbids importing `rng` anywhere under `src/scene/`, and forbids namespace imports (`import * as`) there so no import can reach it another way.
`drawShadows` puts a soft shadow under every foe and hero on the floor below it.

## Drawing tools

- `px`, `line`, `circle`, `polygon`, `ellipseRing`: whole art pixels, dithered when alpha is under 1.
- `fleck`, `hairline`: single image pixels, for tips, tails, glints and thin edges.
- `disc`, `shade` with `soft`: true blends, for smoke, mist and vapour.
- `glow`, `glowLine`, `sparkle` and the `Lights` list: light.
- `Particles` (`src/engine/particles.ts`): sparks, motes, streaks, flakes, vapour, dust, smoke, fire, brands, embers, shards, stars.
  Its own draws come from `fxRng`. A brand (a burning chunk) is play, since it lights a damaging blaze where it lands: spawn it with `rng`, and it is never dropped at the particle cap.
- `SpriteCanvas`: `dot`, `stroke`, `taper`, `poly`, `block`, `hairline`, `pixels`, `shadeEdges`, `commit`, `outline`, `shift` (move the shapes that follow, for a body that leans or sinks as one) and `clipBelow` (erase what sank under the floor).

## What makes it look good

- One light direction per scene. The sun and the moon sit at the upper right, so far things are lit on their right side.
- Value separation first. A foe must read against its era's background at a glance: a lighter rim, a darker outline or a different hue from what is behind it.
- Ramps of three to five tones per material, with hue shifting toward warm in light and cool in shadow. No flat fills on anything larger than a few pixels.
- Motion has anticipation, a smear on the fastest frame and a settle. Effects start fast and bright and end slow and dim.
- Effects are layered: a white or near-white core, a mid tone body, a dark or saturated edge, fine image pixel tips, then light around it.
- Fades break up with dither or thin out in size. A shape that only fades in alpha looks flat.
- The fight must stay readable. An effect never hides a foe's wind-up, the hero or a telegraph for longer than a few frames.

## Frame cost

The simulation steps at 120 Hz and costs little; drawing is the cost.
Measure with a 60 Hz equivalent loop (two steps and one `renderScene` a frame) in a busy fight.
On an M-series Mac the busiest abyss fight (20 foes) takes about 2.5 ms a frame; a phone is four to five times slower, so a frame there has to stay under about 12 ms.
With 18 foes on screen every stage takes 3.3 to 4.4 ms on a Mac that is busy with other work, and the layers, their fog and their light shafts are 0.3 to 0.7 ms of that.

- Per frame cost scales with the image pixels touched. A full-screen `shade` or a glow of radius 100 each frame is expensive; a dozen small glows are cheap.
- Light is per art pixel and costs a quarter of the same area in color.
- Allocate nothing per frame in hot paths: reuse arrays, avoid closures per pixel.
- Static detail belongs in a layer.

## Skill effects

Every skill's in-game effect goes through one module, `src/game/skillFx`, so an early skill reads clean and small and a late or evolved one reads extreme, the same way on every hero.
Kael is the worked example: every one of his 20 skills calls it (`src/heroes/kael/game/drill/skills/` and `src/heroes/kael/game/skills/`).

### The call

```ts
import { skillFx } from "../../../../../game/skillFx";

skillFx("k_flame", "burst", { x, y, reach: 12 }, { damage });
```

- `id` is the skill id. Its level, mastery and evolution are read from the build, and its element from the skill's `element`.
- `shape` is one of `burst`, `slash`, `pillar`, `wave`, `trail`, `bolt`, `nova`, `spikes`, `mark`.
- `at` is where it draws, in world art pixels: `x`, `y`, `face`, `reach` (the shape's base size before the tier grows it), and `toX`, `toY` for a trail or a bolt that runs between two points.
  Grounded shapes (`pillar`, `wave`, `nova`, `spikes`) take the floor as `y`: use `surfaceBelow(x, y)`.
- `damage` is the hit the effect stands for. Pass the real number the skill deals.
- `quiet: true` marks a secondary part (a tick, a repeat, a splash on the second foe). It draws one step smaller, with no shake, hit stop, flash, sound or light, and is the first thing the budget drops.
- `delay` waits before it shows, for follow-up hits.
- `element` overrides the skill's element for one cast, and `signature` draws a hero's own shape over the shared one with the same arguments as a shape (`FxShapeDraw`).

`playSkillFx(shape, cast, at, options)` takes a cast you built with `castFrom(id, element, input)`, for previews and tests.

### Tiers

The intensity of a cast is the skill level (0 at level 1, 1 at level 8), plus 0.1 per mastery level, plus 1 when evolved, plus the damage punch: a third for each doubling of the hit over the hero's expected hit at this hero level (base attack damage times the level power), from -0.3 to +0.6.
A quiet cast takes 0.5 off.

| Tier | Intensity | What it adds |
| --- | --- | --- |
| early | under 0.35 | the bare shape, thin and small, a little light, one quiet sound layer |
| mid | 0.35 to 0.8 | element motifs along the shape, a ground ring or rays, an arrival core, a branch, one afterimage, embers, a light shake |
| late | 0.8 and up | a crossing or flanking second shape (cross cut, side pillars, side bolts, flank streaks), ground cracks, debris, hit stop, two sound layers |
| evolved | evolved and 1.8 and up | the shape at twice the size, a field or wall of it, satellites and arcs to nearby foes, a scorch on the floor, bloom, three sound layers |

An evolved cast of 2.4 and up also fills the screen: a column to the sky, a cut across the stage or a ring to the stage edge.
Mastery moves a cast up inside its tier (`gradeInTier`), and each shape grows by up to a third with it, so mastery 4 reads larger than level 8.
Every mastered cast also shows its mastery marks (`src/game/skillFx/mastery.ts`, numbers in `FX_MASTERY`): one element star per mastery level on an arc above the cast, clear of the hero, the same count as the Mastery pips on the skill card.
Each shape sizes itself from tables by tier rank (for example `RADIUS_BY_RANK` in `slash.ts`, `TALL_BY_RANK` in `spikes.ts` and `pillar.ts`), so the order is the same for every skill whatever its base `reach`.
Numbers live in `src/constants/skillFx.ts` (`FX_TIERS`, `FX_INTENSITY`).

### Element kits

Each element has a kit in `src/game/skillFx/kits/` with its ramp, particles and sounds and four building blocks every shape uses: `motif` (a flame tongue, an ice shard, a lightning fork, a venom tendril with a bubble, a void tear), `core`, `spray` and `linger`.
Shapes never pick colours themselves, so the same shape is a fire scythe for Blaze and a crescent tear for Void.
A hero-specific picture goes in `signature`; it may call `ELEMENT_KITS[element].motif` to stay in the element's style.

### Settings, readability and budget

- Screen shake goes through `shake()`, which the Options toggle and reduced motion already silence.
  A shake only plays with a heavy hit: a hit from one of the hero's five biggest sources at 60% or more of that source's biggest hit, or a blow taking 20% of the hero's max HP (`src/game/heavyShake.ts`).
  With reduced motion (`src/services/reducedMotion.ts`) there is no afterimage, and hit stop is halved.
- Skill effects draw no damage numbers, so the Options toggle for numbers is untouched.
- Every skill effect goes through the calm hero layer (below), so wind-ups and telegraphs stay readable.
- Light is capped so silhouettes survive a bright stage: tier light strength 0.16 to 0.22, bloom only on evolved casts, core glows 0.12, and quiet casts add no light.
- No light washes a body to white, whatever the tier or how much is stacked.
  The frame tones a pixel's summed light by its brightest channel, so stacked colour keeps its hue, and light may never lift a pixel's darkest channel past 180 (`BLEACH_FLOOR` in `src/engine/frame.ts`), so a glow tints a hero or a foe in its element colour and stops short of white.
  Shared shapes and kits draw no pure white: their hottest stroke is the element ramp's top colour, and hits landing close together share one impact light.
  A charged skill's heart is a ring around the hero (`drawStrikeHeart` from `src/drill`), never a disc over the body, and tier art that surrounds the hero draws behind the hero.
- The budget (`FX_BUDGET`): each live effect costs 1, 2, 3 or 5 by tier; past 9 quiet casts are dropped and the rest shed particles, past 16 new casts are dropped.
  At most 90 particles a step, 5 live lights, glow radius 56, shake amplitude 5, one shake per 0.12 s and one hit stop per 0.3 s, and glows only on strokes drawn at half alpha or more.
- Skill effects never flash the sky or dim the screen.
- Measured in Chromium on an M-series Mac with 20 foes on screen and four evolved casts spawned every frame (far past real play): 4.8 ms a frame without skill effects, 7.7 ms with them, the budget holding the screen at five evolved effects.
  One evolved slash costs about 1.5 ms to draw, an evolved burst 0.8 ms, a late one 0.2 to 0.5 ms.

### The calm hero layer

Everything the heroes add in front of the characters is one layer (`src/scene/calmLayer.ts`, numbers in `FX_CALM` in `src/constants/calm.ts`): hero effects, skills, particles and flaring lights.
After it is drawn, it is faded back toward the picture under it, one art pixel at a time (`src/engine/layer.ts`), so the foes under it show through.

- The whole layer draws at full strength, so effects keep their colour; they stay calm by being small and short.
- When the layer covers more than 7% of the screen, it fades with the square root of how far past that it goes, down to 0.62 of its strength. It fades at once and recovers over a few frames, so a big cast never flickers.
- Over a foe that is winding up or striking (any state but drift, walk or recover, and not stunned or frozen) its colours fade to 0.45 over a minion and 0.25 over a mini boss or boss inside the foe's box, rising back to the frame's strength across 8, 16 or 22 art pixels around it, so the veil has no straight edge.
- Over a calm mini boss or boss its colours fade to 0.55 the same way, so a big foe's body and its next move read through any build.
- Within 2 art pixels of a foe effect drawn in the last frame it fades to 0.15, so telegraphs and projectiles have a clear edge.
- The layer's lights follow the frame's strength and the telegraph fade, so a hero's glow reaches across a big foe with no box cut out of it.
- On the pixels of a hero or a foe those lights draw at 0.22 (`bodyLight`, marked by `keepBodyColors`), so a burst lights the scene and never pales a body.

The heroes, the thrown sword, pickups and damage numbers sit outside the layer and stay crisp.
A flash from a lightning strike, the top level ultimate or a boss phase lifts the screen by at most 24 (`SKY_FLASH_LIGHT`), under a third of the scene's own lightning.
At most 9 damage numbers show at once, at most 3 of them a skill's quiet numbers and at most 2 over one foe (`DAMAGE_NUMBERS`).
Quiet numbers on one foe join into one, and every number starts above the foe's HP bar.
Storm arcs and void echoes from Resonance are short and dim (`PROC_LOOK`), burning, shocked and chilled foes shed few particles (`STATUS_PARTICLES`), at most 4 hit sparks show from hits landing at once (`HIT_CROWD`), and kill bursts thin out from the third kill at once (`KILL_BURST`).

### Contact, bodies and defence

- A struck minion flashes bright for 0.045 s with a dark edge, then shows its own colours again (`CONTACT_FLASH`).
  The flash ends on the run clock, so it is over before a long hit-stop is.
  Hits on one foe within 0.16 s of each other do not flash it again.
- Hit-stop scales with the heaviest foe struck and draws on a budget that refills over about a third of a second (`CONTACT_STOP`, `src/game/hitFeel/contactStop.ts`), so a crowd never drags.
- A hero who cannot be hurt blinks with a thin rim, and a struck hero flashes red; the body is never tinted pale.
- A fallen minion or elite leaves a body (`src/game/effects/body/`, numbers in `BODY` and `BODY_KNOCK` in `src/constants/kill.ts`).
  The blow throws it, it bounces, lies and dissolves; elites and minions of weight 0.75 or more fall slowly and land with a thud.
  A flying body knocks down up to 2 minions for 30% of the killing blow, at most 40% of their max HP, credited to the same source, and a chain passes through at most 2 bodies.
  At most 12 bodies lie at once, and mini bosses and bosses leave none.
- A perfect dodge or a parry rings the hero's edge in white, then in the word's colour (`DEFENCE_FLARE`).
- Three kills within 0.7 s of each other slow the world for 0.2 s, play one deep sound and show the count over the hero, at most once every 7 s (`MULTI_KILL`, `src/game/multiKill.ts`).

### Matching the icon

Open the hero's contact sheet of skill icons and, for each skill, name the icon's subject and colour, then pick the shape that draws that subject:

| Icon subject | Shape |
| --- | --- |
| a crescent or blade sweep | `slash` |
| an explosion, a shatter, a flask | `burst` |
| a column, a launch, a plunged sword, a fountain | `pillar` |
| crystals or spikes rising from the ground | `spikes` |
| a ground-running crest | `wave` |
| a dash, a streak, a phase | `trail` |
| lightning from above | `bolt` |
| a ring on the floor, a vortex, a stomp | `nova` |
| a stack, a curse, a sigil on a foe | `mark` |

The colour comes from the skill's `element`; if the icon's colour and the element disagree, fix the element in the skill data, never the kit.
Kael's Rift Wound is Venom in its icon, so its wound and collapse now draw in the Venom ramp.

### Per-skill checklist

1. Find where the skill's hit happens (drill hook, skill behaviour or kit move) and call `skillFx` there with the real damage.
2. One main cast per press; secondary hits, ticks and splashes are `quiet`.
3. Place it on the hero for presses (`hero.x`, `hero.y - 16`, `face`) and on the foe for what lands on it (`enemyCenter(foe)`, or the floor under it for grounded shapes).
4. Keep the skill's own existing effect; the tiered effect sits on top of it.
5. Check it in the Training room (`?training=<hero>`) at level 1, level 8, mastery 4 and evolved, at game scale: no blur, no halo washing out the hero, aligned to the hero and the foe.
6. Check a busy fight with a boss wind-up: the wind-up stays readable.
