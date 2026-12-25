# Moveset design: one layout for every hero

The rework asked for on 13 November 2026 (task T-mac-253).
Owner feedback: only the heroes that reached far, such as Kael with his warp strike, were strong enough to clear the stage.
Every hero now plays on the same buttons, with the same reach and the same defence, and each hero still plays as their own.

## The layout

| Key | Action | Shared code |
| --- | --- | --- |
| J tapped | The hero's own string, the same as before | the kit |
| J held | The warp move: throw the sword, warp to it, strike on arrival | `src/game/hero/warp.ts` |
| K | Guard, held; a parry (perfect guard) when pressed just as a blow lands | `src/game/hero/heroGuard.ts` |
| L | The front dodge, Kael's dash, for everyone | `src/game/hero/dash.ts` |
| I tapped | The selected ability; on a recharging one, the next ready one | `src/game/hero/abilityBar.ts` |
| I held | The wide form of the selected ability, where it has one | `src/game/hero/abilityBar.ts` |
| O | Switch ability by hand | `src/game/hero/abilityBar.ts` |
| U | The hero's one ultimate, charged by holding | `src/game/hero/ultimate.ts` |
| W, Up | Jump | the kit, with the shared `jump` in `src/game/hero/jump.ts` |

`updateHero` reads presses in this order: the dodge, then the kit's own `readActions` (jump, J tapped, and any press its states take over), then the warp, guard, ability, switch and ultimate.
A kit that needs a press first (Kael's counter on J just after a parry) takes it in its own `readActions`, and the shared reader never sees it.

## Tap and long press

J and I tell a tap from a long press in `src/game/input.ts`.
The key going down queues nothing.
Let go within `HOLD_STEPS` (30 simulation steps, 0.25 seconds) and the tap is queued (`attack`, `cast`).
Hold on to `HOLD_STEPS` and the long press is queued at once (`warp`, `castWide`), with no tap after it.
So a long press never also plays the tap's move, and a tap costs only as long as the finger stays on the key.
`holdShare("attack")` says how far a held J is toward the warp, for any look that wants to show it.

## The warp move

Every hero's warp is the same move in numbers.
The throw, the flight speed, the reach (`WARP.reach`), the cost (`COST.warp`, 10 MP), the recharge (`WARP.cooldown`, 2 seconds), the moment nothing can touch the hero, and the arrival blow's power (`WARP.power` plus a bonus for distance travelled) are shared.
A kit's `WarpStyle` gives it its look and one small extra:

- `drawThrown`: the sword in flight. Left out, the hero's own blade drawing flies (`drawThrownBlade` in `src/game/effects/thrownWeapon.ts`), so the thrown sword matches the one held.
- `strike`: the arrival blow, when the hero's sword strikes differently (Kael's thrust with Warpcraft). It deals the `power` it is given, no more.
- `arrived`: a small extra after the blow (a second cut, a mark). The blow carries the power; the extra is flavour and utility.
- `tune`: the numbers the hero's warp skill changes, read on every warp.
- `stat: "ap"`: the warp grows with ability power, for a hero whose damage comes mostly from it, so every warp hits about as hard.

The throw goes at the nearest foe ahead, and the hero lands beside it and strikes.
With no foe in reach the sword flies to a point ahead (`WARP.fallback`).

The arrival blow may be cut by a guard, a dodge or an ability once it has struck (`WARP.cut`).

## Guard and parry

Holding K keeps the guard up.
It blocks blows from the front for stamina (`GuardStyle.blockCost`) and lets a share of the damage through (`GuardStyle.chip`).
A blow from behind always lands.
A blow that meets the guard within `HERO_GUARD.parryWindow` (0.15 seconds) of the press is a parry: nothing is taken, a minion attacker reels, the world slows a beat, MP and stamina come back, Flow rises, the `parry` skill event fires, and then the hero's own `GuardStyle.parried` reward fires.
K still held when the hero becomes able again raises the guard with no parry window, so a parry always needs a fresh press.

Three rules keep the guard fair (`src/game/hero/heroGuard.ts`):

- One touch is one block. After a block or a parry, the same foe's blows stop on the guard for nothing for `HERO_GUARD.blockGap` (0.8 seconds, the time an open hero cannot be hurt again after a hit), so a foe pressed against the hero cannot drain the stamina bar in a moment.
- A broken guard stays down until K is pressed again. Out of stamina, the guard breaks and the blow lands, and a K that is still held leaves the guard down.
- A blow the hero could not have been hurt by costs nothing. While the hero's invulnerable frames run (the moments after a hit, a dodge), a blow stops on the guard with no stamina spent and no damage through.

Guards differ by hero: how much they let through, what a block costs, and above all what a parry gives.

## Abilities on I

A kit lists its abilities in `HeroKit.abilities` (`AbilitySlot` in `src/types/moveset.ts`): its base abilities and the spell skills it holds, in the order O turns through them.
Each ability has its own recharge, and casting one adds no wait to any other.
I casts the selected one; when it is recharging or cannot be paid for, I casts the next ready one in order and selects it.
`cast(wide)` returns false when the hero cannot cast right now, which keeps the press waiting a moment.
With none ready the press is refused with a tick, unless one off its recharge will be paid for in a moment (`paidSoon`, Calder's shots while a reload loads the rounds), when it waits.
The HUD's skill bar (`src/ui/hud/skillBar.ts`) and the touch I button read the live drill session's spells, so every hero's slots look and behave alike.
The warp and the charged skill have slots of their own at its two ends, and a new spell needs an icon in `src/constants/spellIcons.ts`.

## Cutting a move, and presses that wait

A press is kept `INPUT_BUFFER_STEPS` (18 simulation steps, 0.15 seconds) until it can be used.
The shared cast (`ACTION_CLIPS.cast`, 0.48 seconds) may be cut by the warp, the guard or the ultimate once its spell has left the hand on the clip's hit (0.25 seconds), and the dodge cuts it at any time (`castLanded` and `maySharedAct` in `src/game/hero/sharedCut.ts`).
Whether another ability may cut a move is the kit's own cast rule (`AbilitySlot.cast`): Saya's abilities cut at the same moment, and every other hero's wait until the hero is free.
A kit sets the cut point of its own states with `HeroKit.mayAct`; a kit that also enters the shared cast lets it be cut at the same moment.
A press of the dodge, the warp, I or U made before that moment waits for it (`keptPresses` in `src/game/hero/keptPresses.ts`, and `HeroKit.holdsSharedPresses` for a kit's own states), so it goes off as soon as the move may be cut.
A kept press is still there on the step after the move ends, so a second ability pressed during a move that only a free hero may follow casts as the hero becomes free.
A tapped K is not kept, so a parry never comes later than it was pressed; a K held through the move raises the guard at the cut point.

## The ultimate

Every hero keeps the ultimate they start with (`CharacterDef.special`) for the whole run.
Ultimate skills that replaced it are gone.
Each hero has one ultimate skill (`kind: "ultimate"`), named for their ultimate, that upgrades it level by level; `ultimateValues()` in `src/game/hero/ultimate.ts` reads it.

## Balance targets

- Warp: the same numbers for every hero. A kit's extra is worth at most about a fifth of the arrival blow.
- Guard: a block lets through 0 to 50 percent and costs 8 to 25 stamina; the trade sits in the parry reward. A strong parry reward pairs with a weak block, and the other way round.
- Dodge: the same for every hero.
- Abilities: as before, now without a shared wait.

## The final foe

The Unblinking now takes every hit, shows the damage, and has HP no run can wear down (`ENEMIES.unblinking.hp`).
Its lances, tears and gaze hit far harder than anything else in the stage (`ABYSS_HITS`).
How it is beaten stays in the code only (see `agent-studio/charter.md`, Secrets).
