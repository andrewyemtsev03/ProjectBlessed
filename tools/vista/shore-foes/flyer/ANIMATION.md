# The Cliff flyer moves: handover

The game's part: `game/vista/js/flyer.js` (the interface, documented at its top), `flyer-pose.js` (limbs, wings, flight, limp), `flyer-clips.js` (the tables of every clip of DINOSAURS.md, section 5), `flyer-alive.js` (weight on springs, breath, eyes, habits). It borrows `Spring` and `Drift` from `scorpion-alive.js`. The body is as it was approved; nothing in `assets/` was changed.

## What whoever drives it must know

- **Move the root yourself.** Strides, leaning, wing beats all follow from how it really goes. On foot the root is on the ground, in the air it is the underside of the belly, on a ledge the ledge.
- **Set `f.ground`**, or it cannot tell how high it is. It may return null beyond the edge of the ground: it then reckons with the last sand it knew.
- Some clips want to be carried along: `travel(name,t)` metres forward, `height(name,t,{h})` metres over the sand. The yard's `Lead.does()` shows how.
- `lame` is a state (1 left, -1 right), not a clip. From then on it drags that wing whatever it plays on foot.
- **Eyelids** are not in the clips. `update()` blinks them awake (`b.blink`), narrows them stunned or held, shuts them dead (`b.lid=1`). Do not call `b.blink` as well.
- **The rules' sudden stops** (8 m/s to 0 for `dive_wind`, 0 to 14 for the dive, a body carried back over the edge in a third of a second) are taken by the body: root exact, trunk following with its own momentum (`carries()` in `flyer.js`). Aim blows at `at.body` and `at.head`, not at the root.
- **`held`** (the Hanged Man's Hand): the rules have no word for it. `seized()` plays `tipped` and gives the body a quarter of its time. `each()` in `kind.js` shows how to play `held` in the herd's own step.
- Nothing here keeps two of them apart. The yard pushes them away from each other under 3.4 m; the rules must too, the wings are wide.
- `create()` gives the body the `see:'foe'` feel: one that is between the camera and the hero opens round him.
- **The dive's shadow** sharpens on its way down only if the place's sun is wide enough. The desert's `soft` (.003 to .004) gives a crisp edge at every height; the yard uses .018, and the shore's sun should have about that. At 3 m the middle of the shadow is in the picture 46 % of the time with the sun 26 degrees high, 69 % at 35, 87 % at 45, 96 % at 55 (`cover.mjs`): the shore's sun should stand at about 45 or higher.

## At 3 metres, under the real rules

Ring 3.9 to 6 m from him, lean at most 37 degrees (less the lower it flies), lower wing tip never under .8 m. Four flyers in the air fill 1.8 % of the picture (most 6.4), six 3.2 % (most 7.9). One is before half of the hero or more 5.2 % of the time (six: 2.9 %), .6 s at the longest, and opens round him then.

Reaches, measured: dive beak 11.7 m at the end of the lane, stab 3.1 m (3.3 with half of him), wing tips 1.95 to 3.4 m. The stab's lane needs `nose:1.9`, or it hits before the beak is there. A whole table for the rules is in `kind.js`.

## Where to turn what

- A pose or a timing: `flyer-clips.js`. Neck and head angles are the world's, so a level head stays level.
- The folded wings (torn tents): `arms()`, the finger's direction `fd`, which way its skin faces (`pole(-mix(.58..`), and the twist `.35` along it.
- Stride: `STRIDE` in `flyer-pose.js`.

## Tools (all with HERO_MODULES=<folder>)

| | |
|---|---|
| `pose.mjs [clip ..]` | every clip: does it break, jump, go into the sand. `--all [--part 0/8]`: every clip after every other |
| `slide.mjs [0 ..6]` | how far planted wrists and feet slide |
| `apart.mjs` | ten told the same in the same picture: how far out of step |
| `stick.mjs` | stick figures of a clip, without a browser |
| `yard.mjs` | films and stills in the real renderer. Scenes in `scenes.js`: `life`, `attacks`, `ledge`, `stand`, `many` |
| `rules.mjs ring\|dive\|drop\|seize\|pack` | the real `roam-beast.js` and `roam-pack.js` drive the real body, without a browser: speeds, jumps, sand |
| `tr.mjs` | the same over many dice, only the jumps over a limit |
| `reach.mjs` | how far beak and wing tips really go |
| `cover.mjs` | how much of the picture and of the hero they cover, and where the shadow is |
| `roam.mjs` | the real rules in the real game page, stills or film; `--edge 1`: the ground ends near him |
| `cost.mjs` | 0, 6 and 10 of them at 2560x1440, only on a quiet card. On 2026-12-31, High, card at 0 % before: 6 cost 1.0 ms a picture, 10 cost 1.4 (medians of five turns, which spread over about 5 ms, so take it as "one to two"); script 1.05 and 1.58 ms |
