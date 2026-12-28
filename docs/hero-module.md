# How a hero is built

A hero is a self-contained module in `src/heroes/<id>/`.
Shared code reads heroes only through the roster (`src/heroes/roster.ts`, data) and the registry (`src/heroes/registry.ts`, code), and one hero never imports another.
Kael (`src/heroes/kael/`) is the worked example for everything below.

| File | Layer | What it holds |
| --- | --- | --- |
| `character.ts` | data | the `CharacterDef`: name, title, Core line, price, base stats |
| `forms.ts` | data | the base class and the two advanced classes: name, blurb, what each button does, colour ramp, stats |
| `techniques.ts` | data | the techniques and ascensions as the cards show them |
| `index.ts` | code | the `HeroModule`: one kit for each class |
| `base/`, `<class>/` | code | the kit and moves of each class |
| `shared/` | code | what more than one class of the hero uses |
| `art/` | art | `<form>.webp` with `<form>.json`, and the portraits |

Data files stay free of game state, since menus and saves read them while modules load.

## The engine

`src/combat` runs what every hero shares: the move timeline, walking and jumping, evades, blows, the duel rules, Energy, Burst and Rank.
A kit imports from `src/combat` only (its `index.ts`), never from files inside it.

A kit (`src/types/kit.ts`) answers the six buttons:

- `press(button)` runs when a waiting press may act. Start a move and return true. Return false to keep the press waiting a moment (0.15 s).
- `release(button)` runs when a button is let go, whatever the hero is doing. Use it for charges and draws, or read `hero.run.held` and `hero.run.heldFor` in `tick`.
- `tick(dt)` runs every step in real seconds.
- `shape(spec, run)` changes a blow as it is thrown. This is where techniques change reach and power.
- `against(foe)` multiplies what a blow deals to one foe, such as a named rival.
- `landed(hit)` and `felled(hit)` run for each foe a blow struck.
- `meets(blow)` answers a foe's blow: `evade`, `stop`, `counter`, `soak`, or null to let it land. A red blow comes here too; only a kit whose text says so may answer it.
- `began(run)` and `ended(run, cut)` frame a move. `ended` with `hero.ground` true is where a plunge bursts.
- `views()` draws what is not the body: a planted sword, circling blades. `stands()` replaces the free body's frame for a stance.
- `pace()` scales the walk and `haste()` scales how fast every move runs.
- `guise()` names a second set of drawings for the free hero, such as empty hands while the sword is thrown.
- `alpha()` fades the body, and `hidden()` makes foes lose the hero.
- `gauge()` is the hero's own meter on the HUD: `pips`, `bar` or `balance`.

A kit's own state comes from `own()` in the kit and is read with `own<State>()` from `src/combat`.
It is swapped per player in co-op, so never keep hero state in a module variable.
Moving to an advanced class merges the new kit's fresh state under what the hero already carries.

`pressLight` and `pressHeavy` play the usual string (J, J, J, J with K enders). A hero whose J or K works differently writes their own.

### Moves

A move (`src/types/moves.ts`) is data on a timeline in real seconds, with boxes in art pixels from the feet as if facing right:

- `frames`: which drawing shows from when. `squash` bends it and springs back over 0.13 s: anticipation is tall and thin (0.93, 1.07), a strike is long and low (1.15, 0.9).
- `hits`: `power` is times attack, `breaks` is what it takes from a break bar. Quick blows (`light`, `evade`) never break.
- `motion`: the hero's own speed over part of the move.
- `cues`: effects and sounds, from the helpers in `src/combat`: `slashAt`, `bookAt`, `ghostAt`, `dustAt`, `shakeAt`, `soundAt`, `doAt`.
- `link` is when the next press of the same button may start, `cancel` is when any other button may.
- `safe` moments cannot be hurt, `armor` moments take half of a gold blow and are not interrupted.
- `always: true` keeps a stance or a tool from going stale.

Every kit needs a move called `execute`: an execution calls it with the hero safe, and it must call `finishExecution` from a `doAt` cue at the moment it lands.

Timing that feels right: the first quick blow lands within 0.1 s of the press, a heavy within 0.3 s, a wind-up frame holds before every strike, and nothing holds the hero longer than 0.8 s unless the player asked for it.

### Things in the world

`addObject({ step, views, tag })` keeps something alive outside a move: a thrown blade, a storm, a delayed burst. `step` returns false when it is over. Find your own with `objectsTagged(tag)`.
Strike from anywhere with `strike(box, spec, options)`, `strikeAround(x, y, radius, spec, options)` and `strikeFoe(foe, spec, options)`.

### Techniques and ascensions

`tech(id)` is a technique's rank in this run (0, 1 or 2) and `ascended(id)` is whether an ascension was taken.
A hero has twelve base techniques, twelve for each class, and four ascensions for each class.
Of the twelve of a class one is `secret: true`, one is `secret: true, deep: true`, and one is a keystone that `needs` two others.
`not: ["<class>"]` hides a base technique from a class whose moves it does not touch.
Every line on a card must be true in play, and every rank must be felt without reading numbers.

## Effects

`vfx(cue)` from `src/vfx` draws on the GPU stage; the cues are in `src/types/stageView.ts`.
Use the class's own ramp (`formRamp()`).
Keep effects short and hard-edged, so foe warnings always read. `punch`, `impactFrame`, `hush` and `speedLines` belong to executions, crushes and Bursts only.

## Art

Heroes are drawn frame by frame. `tools/heroArt` draws a sheet of eight poses with Codex, cuts it, scales it and packs it:

```sh
cd tools/heroArt
uv run cli.py draw <hero> <form> <sheet>     # draws heroes/<hero>/<form>/<sheet>.json, 1 to 3 minutes
uv run cli.py accept <hero> <form> <sheet>   # after looking at the newest draft in raw/
uv run cli.py pack <hero> <form>             # writes src/heroes/<hero>/art/<form>.webp and .json
uv run cli.py contact <hero> <form>          # a contact sheet at game size to look at
```

Every form has a key sheet (the design reference every other sheet attaches), a motion sheet, a run sheet, a steps sheet and a leap sheet.
Attack sheets are the hero's own: a wind-up frame and a strike frame for each blow at least.
Loose items (a thrown sword, a shard) are poses that say "ONLY the ... by itself, no character", and are named in the `items` list of the sheet so they are anchored at their centre.

### Running, stopping and jumping

The run, steps and leap sheets are never described in words alone.
`tools/heroArt/gait` solves a skeleton for every frame, draws it as a mannequin, and Codex paints the hero over that mannequin.

- `run.json` holds the form's gait: a build (`swift`, `steady` or `heavy`), how each arm is carried, what the hands hold, and a sentence on what trails.
  A build sets stride length, the share of the stride a foot is down, lean, bounce, knee and hip peaks, and how far the chest turns against the hips (`gait/build.py`).
- A planted foot is placed by IK, so it stays where it landed until it pushes off. The other leg swings from the hip.
- Shoulders, elbows, wrists and weapon follow each other a little later each time. The head stays level.
- `steps.json` and `leap.json` name a set of moments in `gait/moments.py`: starting, settling, touching down, rebounding, turning, and one jump in eight frames.
- A form that can lose its weapon has `bareRun.json`, `bareSteps.json` and `bareLeap.json` too.

A painted sheet is laid back on its mannequin by the head, and only the legs are bent to put the sole on the solved stride (`gait/plant.py`).
`pack` refuses a run whose joints pass human limits, whose frames jump, whose foot or weapon leaves the guide, or whose loop does not close, and writes the painted stride length to `src/heroes/strides.json`.
Draw again when it refuses.

```sh
uv run cli.py strides [<hero>/<form> ...]   # measures the packed sheets: joints and planted feet
node tools/sim/motion.ts <hero>/<form> ...  # plays the form and lists missing pictures and pictures that flash by
```

In the game `src/combat/footwork.ts` names the step a free hero is in, and gives each one a least time on screen.
The stride moves by the ground covered, never by the clock, and a faster hero stays longer in the air.
After a blow that could hurt, the hero passes through `recoverLow` or `recoverHigh` before standing still.
None of this touches the fight: it is read only by the picture.

## Checking a kit

`node tools/sim/cli.ts --hero <id> --form <class> --bot thinker` plays a whole stage in a few seconds without a browser and prints what happened.
Give a hero its own bot in `tools/sim/bots/` when the general one cannot play it: it should press what a good player would.
Play it in the training room too: `?training=<id>` on the dev server.
