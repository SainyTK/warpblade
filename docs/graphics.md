# Graphics and frame cost

How Warpblade draws a frame, what each layer is for, and what a frame may cost.
Read this before changing how anything looks.

## The frame

The stage is 320 x 180 art pixels and the frame is 640 x 360 image pixels (`RES = 2` in `src/constants/stage.ts`).
Game positions, hitboxes and effect coordinates are in art pixels.
A picture is made in three steps, all in `paintScene` (`src/ui/gameCanvas.ts`):

1. `renderScene` (`src/scene/renderScene.ts`) draws the world and the foes in software and writes two pictures: the base, which lies under the heroes, and the overlay, which lies over them.
2. The stage view (`src/view/`, three.js) lays the hero sprites and the painted effects over the base on the GPU, at the same 640 x 360, with bloom, shock rings and the camera punch.
3. The overlay goes on top: foe effects, foe warnings, damage numbers and prompts.

So nothing a hero does can ever cover a warning, and there is no setting to get that wrong.

The software part draws into two buffers in `src/engine/frame.ts`.
The color buffer holds one opaque color per image pixel.
The light buffer holds additive light per art pixel.
`compositeSplit` adds the light to the color through a curve: dim light adds one for one, and stacked light eases toward a cap well short of white (`TONE_MOST`).
Light alone never turns a dark pixel white, so outlines under a burst stay readable, and stacking more glow on one spot adds little.
The base's alpha marks figures, so the hush of a finisher can take the colour out of the world and leave the foes theirs.

A foe effect is every effect a foe's own update or a foe effect spawns (`src/game/foeFx.ts`): telegraphs, floor rings, pillars, spikes and projectiles.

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
Painting a look takes 130 to 290 ms on a fast desktop, so the next one is painted a part at a time while the player chooses a card and nothing moves (`prepareScenery` in `src/scene/scenery.ts`).
A look that comes due before any card was dealt is painted the same way during play, which can drop frames.
The world beyond the stage (`src/scene/backdrop.ts`) carries the same wide plate on past both edges without its slabs and braziers, so the sun or moon shows only once.
Above the stage the sky rises out of the stage's top rows and fades into the era's top sky band.
Anything that does not move belongs in a layer, where it costs nothing more per frame.

## Sprites

Every hero class is one sheet of drawings, `src/heroes/<hero>/art/<class>.webp`, with the place and the anchor of each frame in the `.json` beside it.
`tools/heroArt` draws, cuts, scales and packs them.
Which frame shows is decided in `src/combat/view.ts` from the move under way, or from the step a free hero is in (`src/combat/footwork.ts`), and `src/view/sprites` draws it.
A hero standing still breathes in the sprite shader: the rows above the waist sink by a pixel or two, and the head follows a moment later.
A class at Mastery 5 wears its master colours: `src/utils/dyePixels.ts` turns the sheet's colours once, when it loads, by the dye in `src/constants/masterDyes.ts`, and leaves skin alone.
The foes of the first ten stages are built from parts each time they are drawn, on a `detailCanvas` at image pixel detail (`src/engine/sprite.ts`), and some of them, with every foe of the far side, are painted sheets in `src/foeArt/assets/<foe>/`.
A painted foe is described in `tools/heroArt/foes/<stage>/<foe>.json`, drawn, cut and packed by `uv run cli.py foe`, and loaded when a run needs it (`loadFoeArt`, `src/scene/prepareStage.ts`).
A foe keeps its picture for about a thirtieth of a second of game time (`src/scene/foeSprites.ts`), and redraws at once when its state changes.
A foe's draw function must not change game state, spawn particles or read the play generator `rng`.
The game keeps two seeded generators in `src/game/state.ts`.
`rng` is for play only: AI choices, cooldowns, spawns, hit and crit chances, drops, pickups and level-up cards.
`fxRng` is for every draw whose value only reaches the picture: particle spawns, the screen shake, light flicker, afterimage and damage number jitter, and effect fields that only `draw()` reads.
So adding, removing or repainting an effect never changes a fight, and the screen's frame rate never changes what a foe does.
`npm run lint` forbids importing `rng` anywhere under `src/scene/`, and forbids namespace imports (`import * as`) there so no import can reach it another way.
`drawShadows` puts a soft shadow under every foe and hero on the floor below it.

## Painted backdrops

The far side stages paint their sky, far, mid and near layers as pictures (`SceneDef.painted`, `src/scene/world/painted.ts`), 1280 by 360 image pixels each, in `src/stages/<id>/scene/art/`.
`tools/heroArt/scenes/<stage>.json` describes them, and `uv run cli.py scene` draws two pictures of two strips, cuts the strips, darkens the nearer ones and reduces their colours.
The floor and what grows on it are still drawn in code from the palette (`paintedPalette`).
The pictures load before the stage begins; without them the scene falls back to its palette.

The small pictures on the stage screen are stored as `src/stages/<id>/preview.webp`, since drawing a scene takes too long for a menu.
`lab/previews.html` on the dev server draws all of them from the real scenes; save one again after its scene changes.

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
Measure in a real fight at 60 pictures a second, since a quiet scene costs half as much.
In December 2026, on a busy M-series Mac with 10 to 16 foes on screen, a picture took about 4.5 to 7.5 ms of processor time and 7 to 10 ms with the GPU's part.
Version 1.0, measured the same way on the same machine, took 6 to 6.5 and 7 to 7.5 ms.
A phone is several times slower, so treat every millisecond as four.

- Per frame cost scales with the image pixels touched. A full-screen `shade` or a glow of radius 100 each frame is expensive; a dozen small glows are cheap.
- Light is per art pixel and costs a quarter of the same area in color.
- Allocate nothing per frame in hot paths: reuse arrays, avoid closures per pixel.
- The GPU's part is mostly fixed. Effects past the crowd limits in `src/view/constants.ts` get thinner and drop sparks, so a full screen costs about what a busy one does.
- Static detail belongs in a layer.

## Hero effects

A move asks for its effects by data, in the `cues` of its `MoveDef` or with `vfx(...)` from `src/vfx`.
The queue is emptied once a picture, and `src/view/effects` draws what is alive.
Every cue is a type in `src/types/stageView.ts`:

| Cue | What it is |
| --- | --- |
| `book` | a painted flipbook of four frames, played once: crescents, thrusts, bursts, pillars, waves, petals, smoke |
| `arc` | a blade's sweep as a ribbon from one angle to another |
| `line` | a straight streak: a warp, a draw, a shot |
| `ring` | a shock ring that bends the picture as it grows |
| `sparks` | short streaks that fly and fall |
| `trail` | a tapering ribbon behind something thrown |
| `ghost` | a fading copy of the hero |
| `punch` | the camera leans in for a moment |
| `impactFrame` | one or two drawings of stark light and dark |
| `speedLines`, `hush` | for class changes, executions and Bursts |

Painted books are grey.
They take their colours from a ramp of four, core to edge, which is the class's own (`FormLook.ramp`), so one crescent serves 27 classes.
`lab/duel.html` shows a class in a bare room, and `lab/index.html` every effect by itself.

Rules every kit follows:

- `impactFrame` and `hush` belong to the heaviest moments only: a class change, an execution, a Burst.
- Screen shake belongs to the heaviest hits. It goes through `shake()`, which the Options toggle and reduced motion silence.
- An effect lives a quarter of a second or less, unless it is a thing in the world, such as a tornado or hallowed ground.
- No light washes a body to white. Bloom leaves dark pixels alone past `BLOOM.bleachFloor`.
- Effects run on the run's clock, so hit-stop and slow motion hold them too.

### The calm hero layer

What the software frame still draws for heroes, which is particles, flaring lights and pickups' glints, is one layer (`src/scene/calmLayer.ts`, numbers in `FX_CALM` in `src/constants/calm.ts`).
After it is drawn, it is faded back toward the picture under it, one art pixel at a time (`src/engine/layer.ts`), so the foes under it show through.

- The whole layer draws at full strength, so effects keep their colour; they stay calm by being small and short.
- When the layer covers more than 7% of the screen, it fades with the square root of how far past that it goes, down to 0.62 of its strength. It fades at once and recovers over a few frames, so a big cast never flickers.
- Over a foe that is winding up or striking (any state but drift, walk or recover, and not stunned or frozen) its colours fade to 0.45 over a minion and 0.25 over a mini boss or boss inside the foe's box, rising back to the frame's strength across 8, 16 or 22 art pixels around it, so the veil has no straight edge.
- Over a calm mini boss or boss its colours fade to 0.55 the same way, so a big foe's body and its next move read through any build.
- Within 2 art pixels of a foe effect drawn in the last frame it fades to 0.15, so telegraphs and projectiles have a clear edge.
- The layer's lights follow the frame's strength and the telegraph fade, so a hero's glow reaches across a big foe with no box cut out of it.
- On the pixels of a hero or a foe those lights draw at 0.22 (`bodyLight`, marked by `keepBodyColors`), so a burst lights the scene and never pales a body.

The heroes, the thrown sword, pickups and damage numbers sit outside the layer and stay crisp.
A flash from a lightning strike or a boss phase lifts the screen by at most 24 (`SKY_FLASH_LIGHT`), under a third of the scene's own lightning.
At most 9 damage numbers show at once, at most 3 of them a skill's quiet numbers and at most 2 over one foe (`DAMAGE_NUMBERS`).
Quiet numbers on one foe join into one, and every number starts above the foe's HP bar.
Burning, shocked and chilled foes shed few particles (`STATUS_PARTICLES`), at most 4 hit sparks show from hits landing at once (`HIT_CROWD`), and kill bursts thin out from the third kill at once (`KILL_BURST`).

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
- A perfect evade or a counter rings the hero's edge in white, then in the word's colour (`DEFENCE_FLARE`).
- Three kills within 0.7 s of each other slow the world for 0.2 s, play one deep sound and show the count over the hero, at most once every 7 s (`MULTI_KILL`, `src/game/multiKill.ts`).
