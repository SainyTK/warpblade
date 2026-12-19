<p align="center">
  <a href="https://warpblade.sainytk.com"><img src="docs/media/banner.png" alt="Warpblade: Kael stands in the night ruins as lightning strikes beside him" width="100%"></a>
</p>

<p align="center">
  <b>Throw the sword. Become the sword.</b><br>
  A pixel art action platformer: pick a hero, pick a stage, and grow from level 1 to 30 before its boss.
</p>

<p align="center">
  <a href="https://warpblade.sainytk.com"><img alt="Play in your browser" src="https://img.shields.io/badge/%E2%96%B6%20PLAY-warpblade.sainytk.com-7fe3ff?style=for-the-badge&labelColor=0c0a18"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/LICENSE-MIT-e0ac48?style=for-the-badge&labelColor=0c0a18"></a>
  <img alt="5 minutes a stage" src="https://img.shields.io/badge/STAGE-5%20minutes-b4a8ff?style=for-the-badge&labelColor=0c0a18">
</p>

---

## The story so far

The old city fell to the night a long time ago.
Its towers still stand under the moon, and rifts keep opening between them.

The warp knights set a warp crystal into every sword they forged.
Throw such a sword, and its bearer follows it to wherever it lands.
Kael is the last of the knights, and eight other sword fighters now carry blades with a crystal in them, from a duelist's rapier to a drifter's gun sword.
Eight rifts have torn open across the land, each guarded by a lord that came through it, and behind them all waits the Abyss Citadel.

<p align="center">
  <img src="docs/media/gameplay.gif" alt="Gameplay: Kael holds the Warp crystal in the Sunlit Ruins after minute six, cutting down foes from both sides as they strike it" width="100%">
</p>

## Stages

A run is one stage: hold the Warp crystal at its center for 5 minutes.
Choose a hero, then a stage: a new player has the Sunlit Ruins, and every stage you clear opens the next ones.
Your level, skills and skill points start over with each stage, and you grow from level 1 to 30 over its 5 minutes.
Levels come fast early and slow toward the top, since each level costs more experience than the last.

| Stage | Mini boss | Boss | Twist |
| --- | --- | --- | --- |
| Sunlit Ruins | Bramble Tusk | Oakheart | Kind Sun: foes hit softer |
| Storm Marsh | The Mire King | Bog Hulk | Swarming Fen: bigger crowds |
| Cinder Foundry | Forge Marshal | The Cinder Smith | Hot Forge: foes hit harder and break sooner |
| Frostglass Caverns | Rime Oracle | Rimeclaw | Hard Ice: foes last longer and hit softer |
| Thunderhead Skyway | Storm Captain | Tempest Roc | Storm Front: faster foes |
| Drowned Archive | Grand Tomeguard | The Pagewyrm | Gilded Pages: twice the elites |
| Moonlit Ruins | Gravewarden | Gloam Shepherd | Gloam Tithe: more gold, fewer hearts |
| Veil Spires | Rift Marshal | Rift Warden | Torn Veil: three times the elites |
| Blightroot Hollow | Rot Queen | Sporeheart | Rot Bloom: no hearts |
| Abyss Citadel | Void Reaver | Abyss Sovereign | Black Sun: faster foes |

The Sunlit Ruins open Storm Marsh and Cinder Foundry, the stages branch from there, and the Abyss Citadel opens once Veil Spires and Blightroot Hollow are both cleared.
Every stage holds the same foe strength and pace as the Sunlit Ruins over its 5 minutes; only its twist changes the rules.

The hero starts beside the crystal, and the stage stretches several screens to the West and the East.
Foes come through rifts and march on the crystal, and any foe that reaches it strikes it.
When foes stand in front of the crystal, its outline and cracks show through them.
They turn on a hero who comes close, so the hero runs from side to side to meet them.
The clock at the top of the screen counts down the stage, and the bar under it, labelled CRYSTAL and marked with a small crystal, shows the crystal's HP and turns red when it runs low.
The stage is cleared when its boss falls or when the clock runs out with the crystal standing, and lost when the crystal shatters.

The clock sets how strong the foes are and how many come:

- the first wave comes from the West and the second from the East, so you have to cross the field;
- after that each wave comes from the West or the East at random, one side at a time, and lasts a random 9 to 21 seconds, with a warning banner and a blinking edge mark before the side changes;
- from 1:45, from two random sides at once, and flyers from the Sky;
- from 3:00, from every side, with foes rising from Below near the crystal and a random side surging at random times;
- at 3:30 the rifts tear open, and a swarm of older, weaker foes pours in from the West and the East until 48 stand on the field.

Every side has its own edge mark: chevrons at the West and East edges, over the sky rifts for the Sky and on the ground near the crystal for Below.
Warnings about sides and big foes always win over the level-up banner, and the stage name shows at the start of every stage.
Every banner sits on a dark plate, so the damage numbers behind it never bury it, between the HUD and the crystal, so it never covers the skill icons, the charged skill gauge or the hero.

The West sends crowds of weaker foes, the East fewer and tougher ones with more elites, the Sky flyers, and Below foes that rise close to the crystal.
An elite comes at 0:48, the stage's mini boss at 1:30, and its boss at 3:45.
While the mini boss or the boss stands, foes come at 0.3 of the pace.
Bosses and mini bosses have three phases, a stagger bar that breaks into a stun, crowd control that wears off faster each time, an enrage timer, and Reeling: a parry or perfect dodge against their blow opens them to heavier blows for 2 seconds.
STAGGERED and REELING show on a plate over the foe they belong to, a hero standing inside a big foe gets an outline in their own light, and hits on a big foe ring it in white with small sparks on its near edge, so the fight stays readable under a long string.
While a big foe stands, only the three strongest foes at the crystal harm it; blows from the rest glance off a blue ward.
The Sunlit Ruins' mini boss, the Bramble Tusk, has moves of its own: it paws the ground and charges, tramples foes in its path, and stands tangled in its own mane, open to heavier blows, when a hero dodges through or jumps the charge; a stagger in the tangle keeps it tangled.
The Cinder Foundry's mini boss, the Forge Marshal, slams his maul and sends fire cracks running along the floor, and when a hero dodges or jumps the slam the maul sticks in the floor and leaves him open to heavier blows.
The Cinder Foundry's boss, the Cinder Smith, breathes fire from his furnace, and when the flame burns no one he stands spent over his hammer, open to heavier blows, and a stagger then knocks him down.

A fallen hero stands up again at the crystal: after 3 seconds the first time, and a little longer after each fall, up to 30 seconds.

A cleared stage can be bought in Hyper with gold: faster foes, twice the gold, and a reward of its own, such as the stage's Rift Art, which then starts every run.

<table>
  <tr>
    <td><img src="docs/media/stage-foundry.png" alt="Cinder Foundry: a forge city in a volcano, with lava falls, lava pits and a Forgeguard"></td>
    <td><img src="docs/media/boss-rimeclaw.png" alt="Aldric fights Rimeclaw, the frost lynx of Frostglass Caverns"></td>
  </tr>
  <tr>
    <td align="center">Cinder Foundry</td>
    <td align="center">Rimeclaw, Frostglass Caverns</td>
  </tr>
  <tr>
    <td><img src="docs/media/boss-tempest-roc.png" alt="Yun faces the Tempest Roc on a stone bridge above the storm"></td>
    <td><img src="docs/media/boss-pagewyrm.png" alt="Zafir cuts at the Pagewyrm in the Drowned Archive"></td>
  </tr>
  <tr>
    <td align="center">Tempest Roc, Thunderhead Skyway</td>
    <td align="center">The Pagewyrm, Drowned Archive</td>
  </tr>
  <tr>
    <td><img src="docs/media/stage-blight.png" alt="Brynn in Blightroot Hollow among glowing spores and roots"></td>
    <td><img src="docs/media/stage-veil.png" alt="Aldric guards the crystal in Veil Spires as a Spire Colossus raises its fists to slam"></td>
  </tr>
  <tr>
    <td align="center">Blightroot Hollow</td>
    <td align="center">Spire Colossus, Veil Spires</td>
  </tr>
</table>

## Growth: Resonance and Fusions

In a stage, 12 levels give a skill point, from level 4 to 29, at the levels the clock reaches at even steps: one about every 25 seconds.
In the wave arena every level up to the cap of 30 gives a point.
A level up with a point gets a chime, and the "Level N" banner when no warning is showing; the others only a soft ring at your feet.
Points open on three cards as soon as you level up: one is always a new skill and one the next rank of a skill you hold, so each pick weighs a wider build against a deeper one.

Every skill and every Rift Art belongs to one of five elements: Blaze, Frost, Storm, Venom and Void.
An element's rank is the sum of the levels you hold in it, and every rank adds to every hit you land:

- Blaze burns.
- Frost chills, then freezes, and frozen foes take more.
- Storm arcs to nearby foes.
- Venom poisons, and every poison stack makes the foe take more from everything.
- Void echoes the hit a moment later.

Arcs and echoes are hits too, so they burn, poison and arc again.
A build that leans into two or three elements multiplies its damage, and by the Citadel a good build fills the screen.
Two elements at rank 12 fuse into one of ten Fusions, such as Plasma (Blaze and Storm: arcs set foes burning) or Thunder Echo (Storm and Void: every echo arcs).
At rank 20 an element gains a finishing power, such as Wildfire, where burning foes explode when they fall.
A card says what it adds to your Resonance and what that step buys, such as Storm 4 to 6: chance to arc to a nearby foe 24% to 30%, or Frost 2 to 3: foes freeze after 8 frost hits.
A card adds "no change yet" when the step leaves the figure where it was, and names the Fusion a step would complete; a Fusion's name stays ??? until you make it once.

<table>
  <tr>
    <td><img src="docs/media/cards.png" alt="Skill cards coloured by element, each showing the Resonance it adds"></td>
    <td><img src="docs/media/shot-late-build.png" alt="A late Storm and Void build in the Abyss Citadel: arcs and echoes chain through a crowd"></td>
  </tr>
  <tr>
    <td align="center">Cards and Resonance</td>
    <td align="center">A late build in the Abyss Citadel</td>
  </tr>
</table>

When a stage ends, cleared or fallen, the result screen shows your grade, the time ("Cleared in" or "Held for"), level, foes defeated, damage and gold, what the run unlocked, your best run on that stage, and the damage of every source.
A fallen run keeps its gold.
From there, play the stage again, choose another stage, go back to the main menu or visit the Armory.

<p align="center">
  <img src="docs/media/result.png" alt="The result screen: run stats, best runs with new records marked, and Play again, Main menu and Armory" width="70%">
</p>

## Features

- **One moveset for every hero.** Every hero plays on the same buttons and fills them with their own moves.
  `J` chains up to three ground slashes and a jump slash, and held, it charges four tiers of the hero's charged skill (Kael's Crystal Crescent, Rift Spires, Astral Rift and Crystal Nova).
  A bar over the hero fills through the four tier marks and names the tier reached; each tier costs more MP and recharges longer.
  `L` dashes on the ground or once in the air, and during a slash it dashes as soon as the blow lands; jump out of a ground dash to carry its speed.
  `U` throws the sword and warp strikes the nearest foe ahead whenever it is ready.
  `K` guards from the front, a tap just before a blow lands parries it and reflects the blow, and `K` during a slash opens an enhanced parry.
  `I` casts the selected spell at once; every spell and Rift Art has its own cooldown and MP cost, and when the selected one is recharging or MP is short, `I` casts the next ready one, so pressing it fast fires several spells in a row.
  `I` during a slash sets the spell into the sword for the next three hits, and that also spends its cooldown and MP.
  `O` cycles the spells: the hero's own three, then every Rift Art earned.
- **Combos that play the same every time.** Each press of J plays one whole blow with a wind-up, a strike that holds through the hit and a follow-through, in the same order wherever the foes stand.
  A swing hits every foe its arc passes through, flyers at head height included.
- **Keen timing.** Press J just after a blow lands and the next one is a sure critical hit with a gold slash.
- **Positioning pays.** Hits from behind deal 1.5 times the damage and foes in the air take double, with the numbers popping out of every hit.
- **Low health warning.** At a quarter of HP or less, a faint red light glows in from the edges of the screen, and under a tenth it grows wider and beats like a heart. It fades in and out as HP drops or comes back.
  A fallen hero drops to one knee on the planted sword before the result screen opens.
- **Fights that need skill.** Many foes guard from the front, flyers dive and shoot, and every attack has a wind-up you can read.
  Parry a blow to take nothing and turn it back, or dash through it at the last moment for a perfect dodge and slow motion.
  Parry or perfect-dodge a mini boss's or boss's blow and it reels for 2 seconds in a gold outline: your own blows, abilities and ultimate hit it 1.5 times as hard, its stagger bar fills twice as fast and its next attack waits.
- **Stamina.** The green stamina bar, labelled DASH, pays for dodges and blocks.
  Each dodge spends 50, half of Kael's bar, so two dodges in a row leave him out of breath until it refills, and every blow the guard blocks costs some more.
  It comes back after a short pause, slower while the hero attacks, and a perfect dodge or a parry gives some back.
- **Hero skills.** Every hero has 20 skills of their own, each with eight levels taken in three ranks, an element and an evolution: attacks, movement, spells, damage over time, summons and one skill that upgrades the charged skill.
  In a solo stage, the cards open 0.35 s after a level that gives a pick and pause the game while they are open.
  A build holds 4 skills at first and up to 6 as levels 10 and 20 open more slots, and every run starts with 2 rerolls, 2 skips and 1 banish to steer the cards.
  A skill card raises a skill by one rank, and a skill has three ranks, so 6 skills would need 18 picks and a stage gives 12: picks alone cannot max them all.
  The cards also offer ranks for the charged skill, element attunements and Rift Art levels.
  A Rift Art card from level 2 lists in figures only what that level changes: damage as a multiple of attack, size and reach as their growth in percent, and each status it applies.
  Each skill card names the threat it answers in a crystal defense: Crowd, Boss, Air or Survival, and the cards of one pick answer different threats whenever the hero has the skills for it.
- **Chests and evolutions.** Elites with a gold ring and bosses drop chests in solo play.
  In a stage the elite called at 0:48 and the mini boss always drop one, and the other elites one in every fifteen.
  Touch a chest to open it.
  The game plays on: a small panel under the HUD bars lists what the chest gave for a few seconds, then fades.
  A chest raises held skills by a rank and Rift Arts by a level, sometimes three or five at once, and a stage boss's chest always raises at least three.
  Only chests give Mastery: four more steps of power and Resonance for a skill at its top rank.
  Later in a stage a chest can evolve a skill at rank 3 whose partner skill is held at rank 2 or more.
  Kael's Fire Flask evolves with Crystal Familiar into Sunflask.
  Until the player has made an evolution once, a card names only the partner's element: "evolves with a Frost skill".
- **Flow.** Every hit of the hero's own adds a stack of Flow, up to 25, each one +4% damage on every source, so a full bar doubles it; a perfect dodge or a parry adds six, and getting hurt leaves three eighths of it.
- **Experience to pick up.** Slain foes drop lime orbs of experience that bounce on the floor. Walk over them to collect them; any left behind fly to the hero after 4 seconds, or in a room to the nearest standing hero.
  Attack and ability power grow 8.7% with every level, compounding; levels leave max HP and MP as they are.
- **Heart Shards and Mana Shards.** Max HP and MP grow only from shards: every boss drops a Heart Shard (+3 max HP) and a Mana Shard (+2 max MP), and elites and other foes sometimes drop one.
  Walk over a shard to take it; the HP and MP bars grow longer as shards come in.
- **Drain and regeneration.** Two skills of every hero carry a price: one adds power but drains HP every second, the other regains HP at the cost of MP, or MP at the cost of power.
  The card shows the drain in red and the regeneration in green, and the HUD shows the net HP a second next to the HP bar.
  A drain never takes the last point of HP.
- **Damage by source.** The result screen lists every source of damage with its level, total damage and damage per second: the hero's attacks, abilities and ultimate, each skill that strikes on its own, and each element's Resonance.
- **The Codex.** The Codex on the start menu lists the five elements, the Fusions, the Rift Arts and every hero's skills and evolutions, with Fusions and evolutions not yet made shown as silhouettes, an evolution with its partner's element and a Fusion as ???.
- **Gold and the Armory.** Foes drop pixel coins that the hero picks up by touch, and any left behind fly to them after a moment.
  Runs unlock Armory items through goals; each then costs gold that rises a little with every purchase, refunds in full and can be switched off.
  It sells stats in levels, more rerolls, skips and banishes, Lodestone and Aftershock, and Curse, Greed and Growth, which trade harder foes or more gold and experience.
- **Unlocks.** A new save has Kael, Cerise, five skills each and the Sunlit Ruins; goals such as kills, bosses, levels, gold, Fusions and evolutions open the other heroes, skills, stages and Armory items, and the result screen shows the next goals.
- **Achievements and hero unlocks.** Achievements track goals across runs: bosses reached and beaten, foes slain, long combos, perfect dodges, big foes made to reel, evolutions, coins banked and The Unblinking.
  Most pay coins, a few stay hidden as ??? until an earlier one is earned, and a small banner slides down when one is earned without stopping play.
  The Achievements page on the start menu shows what each one asks, with a progress bar for those that count up, and the result screen names those a run earned.
  Kael and Cerise are free; every other hero is unlocked with coins on the hero screen, each one costing more than the last (see [docs/achievements.md](docs/achievements.md)).
- **Nine sword heroes.** Start opens the hero screen, a roster of hero tiles over one panel for the hero in focus.
  Every hero fights with a sword that carries a warp crystal, and each plays the shared moveset in their own way:
  - Kael, the warp knight (crystal longsword): casts elemental spells into his sword combo.
  - Cerise, the duelist (rapier): earns Points with Keen thrusts and chains ripostes after a parry.
  - Aldric, the shield knight (arming sword and kite shield): walks in behind a shield that stops every blow and turns blocks into Valor.
  - Vesper, the twin blade (long sword and short sword): gets faster with Tempo and keeps foes in the air.
  - Saya, the quickdraw (katana with scabbard): stores her cuts in foes and releases them all when she sheathes.
  - Yun, the sword sage (jian): spirit swords repeat his blows at range and fly out on his abilities.
  - Brynn, the heavy blade (greatsword): swings through hits with armour and ends her combo in a shockwave.
  - Zafir, the dervish (scimitar): walks through spins that cut both sides and leave bleeding wounds.
  - Calder, the trigger blade (gun sword): fires a round into the wound on a Keen hit and counts the rounds in his chamber.

  Kael and Cerise are open from the start, and the other seven are bought with coins.
  The hero behind the menu changes as you look through the cards, and the choice is saved in this browser.
  A hero with a second job has a JOB row under the stat bars: a locked job shows a padlock and what opens it, and the chosen job sets the portrait, the title and the hero behind the menu.
- **Class advancement.** A hero can grow a second job with its own look and its own way to fight on the same buttons.
  Kael and Cerise have one each, opened by clearing the Sunlit Ruins with that hero in a solo run; the job then opens on the hero screen.
  Kael's Prism Knight wears a pale violet coat with a crystal pauldron and fights in prism light.
  He plays on the same new controls as the Warp Knight, but he is a heavier knight: he runs, dashes and swings slower, hits about 1.75 times as hard with every slash, pushes and staggers foes, and takes about a third less damage with a guard that lets less through.
  His second slash is Prism Thrust, a long lunge that lodges a prism shard in the foe, and his third is Shatterfall, an overhead cut into the floor that shatters every shard nearby for extra damage.
  His warp strike, his parries and his first two charged tiers lodge shards too, and his last two tiers shatter them.
  Cerise's Rose Warden wears a crimson coat with gold trim and a briar wound round her sword arm.
  She is heavier than the Duelist and holds her ground: her block lets 30 percent through for 16 stamina, against the Duelist's 45 percent for 20.
  Every blow she blocks plants a thorn in the attacker, a parry plants two and her warp's arrival thrust one, up to three on a foe for 6 seconds.
  J pressed during the parry fires her lunge at once as a Keen Bloom Riposte, and the lunge, the Briar Lunge, bursts every thorn in the foes it strikes, as do her two biggest charged skills.
  The Warp Knight and the Duelist play as before, and co-op rooms and the wave arena play every hero's own job.
- **Stage hazards and pits.** Lava vents, falling icicles, wind gusts, poison pools, ink tides, mud vents, grave hands and rift tears, each warned before it strikes.
  Falling into a pit costs some HP and sets you back on firm ground, and foes knocked into one are gone.
  You can pass regular enemies, but defeating them earns experience and helps your grade.
- **Platform movement.** Press Jump during a dash to carry its speed into the air.
  Press Down on a ledge to drop through it.
  Hold toward a wall to slide or hold Jump into it to climb.
  Jump at the wall to rise along it, or steer away as you jump to kick off.
- **Co-op for up to four.** Co-op on the start menu hosts a room in your browser, and friends join with its five-letter code or an invite link.
  Each player picks a hero, the same hero twice is fine, and a P1 to P4 tag in the player's colour floats over each hero.
  Co-op keeps the 30-wave arena and the classic moveset, with more and tougher foes for each extra player.
  Experience is shared, but every player chooses their own skill cards when a wave is cleared and banks their own coins.
  A fallen player is down until the wave is cleared, then rises with half HP; the run ends when everyone is down at once.
  The host's browser runs the game and streams it to the others over WebRTC; [docs/multiplayer.md](docs/multiplayer.md) has the design and its limits.
- **Plays anywhere.** The game fills the whole screen at a whole-number pixel scale, with the scene continued to every edge. Keyboard on desktop, a pixel touch controller on phones and tablets, no install.
  When the window leaves room above the stage, the HUD moves out of the fight: in full on a phone held upright, or compact on either side of the pause button in a small desktop window.
  On a phone held upright the HUD spans the screen above the stage, with the bars on the left, the counts on the right and the skill tabs in rows under them, and the stage moves down when the HUD needs more room, never into the touch controller.
  The spell tabs wrap into rows right of the pause button, so every Rift Art fits.

## Controls

Every hero plays on the same keys in a stage.

| Key | Action |
| --- | --- |
| `A` `D` or arrows | Run |
| `W`, `Up` or `Space` | Jump; hold to jump higher. Press while sliding on a wall to kick away |
| `S` or `Down` | Drop through a ledge |
| `J` | Slash: up to three ground slashes, one in the air. Press again just after a blow lands for a Keen hit |
| `J` held | Charge the hero's charged skill through four tiers, release to strike. Each tier costs more MP and has its own cooldown |
| `L` or `Shift` | Dash on the ground or once in the air. During a slash, dash once the blow lands |
| `U` | Throw the sword and warp strike the nearest foe ahead |
| `K` | Guard: hold to block from the front, tap just before a blow lands to parry. During a slash, an enhanced parry |
| `I` | Cast the selected spell or Rift Art, or the next ready one when it is recharging or MP is short. During a slash, set it into the sword |
| `O` | Switch to the next spell or Rift Art |
| `M` | Sound on or off |
| `Esc` or `P` | Pause and open the menu |
| `F` | Fullscreen on or off |

Co-op rooms keep the classic moveset: `J` held warps, `L` dodges, `I` casts at once, and `U` charges the ultimate.
The Controls screen lists every key of the mode you are in.

On phones and tablets a touch controller appears, in landscape or portrait, and hides again when you press a key.
The stick on the left appears wherever your left thumb lands.
Push it to walk, push it all the way to run, push up to jump and down for the down variants.
The buttons on the right sit in an arc around a large Attack button: tap it to attack, and hold it to warp.
Around it sit Jump, Dodge, Guard, an ability button that casts on a tap and casts the wide form on a hold, Switch, and Ultimate.
Switch shows two arrows chasing round a ring with the selected ability's colour at its centre.
In a stage, holding Attack charges the charged skill, the ability button casts the next ready spell, and the Ultimate button becomes Warp.
Each hero's buttons carry that hero's own names where they differ.
Several fingers work at once, and a thumb can slide from one button to the next.
Hold Ultimate to charge it: its ring fills one quarter per level, and you strike when you let go.
Buttons dim while their action lacks MP or stamina or waits on a cooldown, and phones that support it give a short vibration on each press.
The page holds still under your fingers: double taps, pinches and long presses never zoom, select text or open a menu.

The game opens on a start menu with Start, Co-op, Armory, Achievements, Codex, Controls and Options, and how many stages you have cleared.
Start opens the hero screen: pick a hero with `A` `D` or the arrows and choose it with `J` or `Enter`.
For a hero with jobs, `S` or Down moves to the job row, where `A` `D` or the arrows change the job and `J` or `Enter` chooses; on touch, tap a job's chip, then the panel.
The stage screen follows: look through the stages with `A` `D` or the arrows and begin with `J` or `Enter`; a locked stage names the stages that open it.
`S` or Down moves to the Mode row, where `A` `D` switch between Normal and Hyper, and a Hyper still for sale asks "Buy?" before it spends gold.
`Esc` goes back to the hero screen.
In the Armory, pick an item once to see "Buy?" and again to buy it, and switch a bought item on or off with A and D or its On or Off chip; a locked hero on the hero screen asks the same way before it is unlocked.
When a run ends, its result opens with Play again, Choose stage, Main menu and Armory.
Pausing adds Resume, Restart run and Quit run, and freezes the game until you resume.
Move through the menu with the arrow keys or `W` `S`, pick with `J` or `Enter`, and go back with `Esc`; the mouse and touch work too.
The Controls screen lists every key from the game's key map, and on touch screens the stick and buttons as they look on screen.
Options holds sound, volume, music volume, screen shake, damage numbers, vibration on devices that can vibrate, and fullscreen, saved in this browser.

In a stage, 12 levels give a skill point: 4, 8, 11, 14, 16, 19, 20, 22, 24, 26, 28 and 29; in the wave arena, every level up to the cap of 30.
The skill choices open when you level up.
Leave, or `Esc`, puts the cards away with your points kept; they open again at the next level up that gives a point, or when a big foe falls.
In co-op the cards open for every player with points.
Choose with `A` `D` or the arrows and learn with `J` or `Enter`, press `1` to `3`, or click or tap a card.

## Patch notes and feedback

Every update is written up on the [patch notes](https://warpblade.sainytk.com/patches/) page, with the reason behind each change.
Report a bug, a balance problem or an idea through the [game feedback form](https://github.com/SainyTK/warpblade/issues/new?template=game-feedback.yml) on GitHub, and give a thumbs up to [what other players asked](https://github.com/SainyTK/warpblade/issues?q=label%3Agame-feedback).
The studio reads new feedback every night, replies on the issue, and closes it when a patch addresses it, or explains why it will not.
Both are linked from the start menu.

## Run it locally

```sh
npm install
npm run dev
```

Other commands: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run lint`, `npm run format`.

The stack is TypeScript, Vite and Biome.
The only runtime dependencies are two web fonts (Tiny5 for display and UI text, IBM Plex Mono for body text) and [PeerJS](https://peerjs.com), which loads only when a player hosts or joins a room.

To pose every frame of every hero's moves, run the local [studio](studio/README.md).

## How the pixels are made

This game is also my sandbox for learning how to make pixel art and effects that look good.
Every stage, every foe and boss, the HUD and most effects are drawn pixel by pixel at runtime.
The heroes and some of their skill effects come from generated art atlases (`src/generatedHeroArt/`, `src/effectArt/`), posed on the same rig the code-drawn heroes use, which stays as the fallback.

The viewport is 320 by 180 art pixels, scaled up by a whole number so every pixel stays square.
The frame itself is drawn at twice that, 640 by 360, so the heroes and the effects can carry detail half an art pixel fine.
The stage, the foes and the text keep whole art pixels.
Around the stage, the sky, ridge and stone floor are continued on the same pixel grid and fade out at the edges, so there is no frame.
Each frame is drawn into two buffers, as in Sprite Fusion's effects:

- a color buffer for opaque pixels, faded with a 4 by 4 Bayer dither, or truly blended for smoke and mist;
- a light buffer for additive glow, kept per art pixel and composited on top.

The rules I took from the references, and where they show up:

- Build effects from lines, rims, sparks and light, not flat fills. The slash is a crescent that whips out white at the rim and cools down a blue ramp as its tail follows (`src/game/effects/slash.ts`).
- Put light everywhere. Hits, spells and pickups add lights that flare and fall away with life squared (`src/engine/lights.ts`).
- Use real motion. Sparks stretch with speed and bounce, smoke swells and thins, fire cools down its ramp into smoke, shards tumble and settle (`src/engine/particles.ts`).
- Choreograph in phases: gather, release with a white flash, spread, linger, fade. The lightning bolt marks its target before it strikes, and the ice spikes erupt one after another, stand, then shatter.
- Give every blow an act. Each attack winds up the opposite way, snaps to a new silhouette on the hit frame, freezes the game for a few hundredths of a second on contact, shakes the screen and follows through (`src/heroes/kael/constants/clips/`).

Every hero is drawn from a small skeleton every frame (`src/rig/drawHero.ts`).
The spine runs from hip to neck through a chest point that a pose can push forward or back, so a hero can lean flat into a lunge, arch under a raised blade or hunch into a wind-up.
A pose can also turn the hero's back to the camera or mirror them to face behind, which is how the spins read as spins.
Arms and legs are placed by two-bone reach, each elbow can bend either way, and each boot tilts to point the toes or rock onto the heel.
The heroes are drawn at the frame's finer grid: each part is lit from the top left with a light edge and a shadow edge, plate armour carries a glint, and the head is a 24 by 22 pixel portrait with a lit eye.
Every hero shares this rig and differs by their skin: colours, head art, sword and any item in the off hand (`src/heroes/<id>/look/`).
Each body part is outlined where it overlaps the one behind it, and the whole figure gets a dark outline.
Every move, action and state is a keyed clip sampled at 30 frames a second, with a pose keyed on nearly every frame; idle, walk, run, charge and the throw wait loop (`src/constants/clips/` for the clips every hero shares, `src/heroes/<id>/constants/clips/` for a hero's own).
Scarves, hair tails, capes, sashes and tassels are verlet ropes, so they trail behind the hero as they run and warp (`src/game/hero/chain.ts`).

The README images are captured from the game in a 1280 by 720 window, at four times the art pixels.

## Project layout

```text
src/
  main.ts          wires everything and runs the 120 Hz loop
  types/           shared types
  constants/       stage layout, palettes, the poses and clips every hero shares, tuning, key map, touch controller layout, waves, coin drops, the Armory items and the unlock table
  utils/           pure helpers: math, color, seeded random, stats, experience, level-up picks, wave plan, Armory prices, goal text and save parsing
  engine/          the pixel renderer: frame buffers and painter, particles, lights, sprite canvas
  rig/             the rig every hero is drawn on: pure drawing from a pose and a hero's skin
  heroes/          the roster, and one folder per hero with its stats, look, clips, kit, moves, skills, ultimate, icons and touch art (see docs/hero-module.md)
  stages/          one folder per stage: its layout, scene, foes, boss, Rift Art and hazard, and the registries that read them
  drill/           the stage movement and combat engine every hero plays on: slashes, dash and warp strike, guard and parry, spells and infusion, charged skills
  services/        sound effects and music on Web Audio, saved options, run and stage records, the chosen stage and meta progress in local storage, the Fullscreen API, vibration, the clipboard
    coop/          the PeerJS links of a co-op room's host and guests, and the game stream
  store/           the player's options, the gold bank, the Armory, unlocks and achievements kept between runs, achievement tracking, and the co-op room as the menu sees it
  game/            the simulation
    coop/          a co-op room: the host's run with every player's hero, the host and guest sessions, player tags
    hero/          the moveset every hero shares (warp, guard, dodge, ability bar, ultimate charge), the motion layer, rope physics, the combo engine and the per-step update
    enemies/       every foe's drawing and behavior, one folder per era (day, rain, twilight, abyss; the night foes sit at the top level)
      kinds/       one kind per foe type, the registry the game looks foes up in
    effects/       slash, impact, floor ring, cast ring, warp line, rift, the thrown sword and the shadow orb
    spells/        the explosion that spells share
    ultimates/     the cast every ultimate goes through
    skills/        the skill runtime: events, queries, targeting and precise payoffs
    adventure/     a stage run: the Warp crystal, the clock, the sides foes come from, big foes, revives and hazards
    arts/          Rift Arts as spells in every hero's spellbook, their levels and the boss weaknesses
    resonance/     element procs on every hit, their effects and Fusions
  scene/           background, the backdrop around the stage, the order layers are drawn in, and the dissolve between eras
    eras/          one scene per era: palette, sky, decorations, weather and lighting
  site/            the patch notes page and its shared header and shell
  content/patches/ one JSON file per patch, read by the patch notes page
  ui/              HUD, level-up pick, menu, keyboard input, touch controller, stage sizing
    menu/          start and pause menu: main, Armory, Achievements, Co-op and its lobby, run result, Controls and Options screens
    achievements/  an achievement row, its trophy, the earned banner and their styles
    coop/          the co-op line under the pause button
    armory/        the Armory's rows and styles
studio/            a local tool to pose every frame of every hero's motion clips (see studio/README.md)
docs/
  hero-module.md   how to add a hero: the files it owns, every hook and the checks it must pass
  moveset-design.md the layout every hero shares: the warp, guard and parry, dodge, abilities and ultimate
  combo-design.md  what the combo takes from Grand Chase and what it leaves out
  meta-progress.md gold, the Armory items and their prices
  achievements.md  the achievements, how they are tracked, hero unlock prices and how a hero adds its own
  motion-standard.md the rules every hero's animation follows
  pick-pacing.md   when picks come, how far the skill cards go and Second Wind after them
  growth-design.md in-run growth: experience, cards, Resonance, Fusions, Flow and chests
  multiplayer.md   co-op rooms: who runs the game, what crosses the network, downs, picks, coins and what is left for later
  media/           README banner, gameplay GIF and screenshots
```

## Sound credits

Every sound effect and music loop comes from free CC0 packs.
[public/audio/CREDITS.txt](public/audio/CREDITS.txt) lists the source file, pack, author and link for each one.

- Sound effects: [The Essential Retro Video Game Sound Effects Collection](https://opengameart.org/content/512-sound-effects-8-bit-style) by Juhani Junkala, [Impact Sounds](https://kenney.nl/assets/impact-sounds), [Interface Sounds](https://kenney.nl/assets/interface-sounds) and [RPG Audio](https://kenney.nl/assets/rpg-audio) by Kenney, [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx), [80 CC0 creature SFX](https://opengameart.org/content/80-cc0-creature-sfx) and [40 CC0 water / splash / slime SFX](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) by rubberduck, and the [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) by artisticdude.
- Music: [4 Chiptunes (Adventure)](https://opengameart.org/content/4-chiptunes-adventure) and [5 Chiptunes (Action)](https://opengameart.org/content/5-chiptunes-action) by Juhani Junkala.

## References

- Hugo Duprez, [How to make (good) pixel art effects with Claude](https://www.spritefusion.com/blog/how-to-make-good-pixel-art-effects-with-claude)
- Sprite Fusion, [open-source pixel art VFX](https://www.spritefusion.com/pixel-art-vfx)
- [pixelfx](https://github.com/patch-gg/pixelfx), the effect library and authoring guide built on those effects

## License

MIT, see [LICENSE](LICENSE).
The particle kinds, the frame model and the slash crescent are adapted from Sprite Fusion's open-source pixel art VFX, MIT License, Copyright (c) 2026 Hugo Duprez.
