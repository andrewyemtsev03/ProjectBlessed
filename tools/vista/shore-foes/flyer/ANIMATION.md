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

## The pack one can fight: `js/roam-flyer.js`

`gpu-fight.html?roam=1&kind=flyer&many=6&packs=1` on the Court. The skeletons of the trial are `kind=flyer_trial`. The table is `FLYER` in that file (readable in Node, no page needed); `kind.js` here is the older one of the animation tests.

**A place says where they may sit.** `perches:[{position:[x,y,z],rotationY}]` beside `pack` in its anchors, or `perch:[..]` at the pack itself. A pack takes those within its radius + 11 m, from .35 to 6 m over its ground, and leaves at least one of its own on the ground. Good perches are open: a metre free on each side for the wings (closed they stand .6 m out, landing 3 m), nothing taller between them and the camera, and the way out (`rotationY`) clear for 4 m. Without any they rest on the ground.

A pack looks at each perch itself, once, when it begins (`fits`), and leaves out without a word those it could only reach through something: 1.1 m open round its front, nothing higher before it for 3.6 m, and a gate 2.6 m out by which it is flown at. Cloths count too, if the place gives them (`place.cloths`: geometry in the world's metres).

**They keep clear of what stands** (`js/flyer-air.js`: how far every spot of the ground is from the nearest thing more than 2 m high, a grid of 25 cm from the roof map and the cloths, once while loading). In the air 2.4 m where there is room, a ring round him is made narrower or flown the other way round, a dive is begun only where its lane is open and ends before what stands behind him. `walls.mjs` counts it.

**While calm** one of four and more glides round them at 3 m (6.2 m from the middle, narrower where something stands), the others perch, preen, or stand on the sand; every 14 to 24 s the one in the air sits down and another drops off. Found, those on perches drop off by themselves; none begins a dive below 2.3 m.

**On foot** they mean to keep 2 m between their trunks (measured: under 1.6 m for 1 to 2 % of the time, the nearest .9 to 1.4 m; the one whose turn it is to stab goes on, the others give way), in the air 3.6 m beside each other. The stab: its beak meets him where the clip has it (.03 to .10 s after it starts), stops at his skin, and it draws back first if he stands under 1.9 m. The wing blow comes only if he has stood within 2.5 m for 1.2 s, and carries it off into the air if it is not lame and fewer than half of them are up.

**The dive, how it is got out of** (`play.mjs`, 6 flyers, a minute each, never fewer than six): its aim follows him until .6 s after the wind-up has begun, and it meets him at about 1.15 s. Standing 33 blows a minute, walking about 9 to 10, a roll .35 s after the tell 12 to 14 (too early: it aims anew), a roll .6 to 1.1 s after it 0 to 2. So: roll when it lets go, not when it rears up. Against dark ground (under the awnings, before the arcade) the wind-up is hard to see; its shadow, which stands still on the sand, tells then.

**Their ends.** Limp out of the air, over the edge back onto the ground; frozen in the air it falls as it was and breaks; Fate takes it at its height; the Hand holds it struggling (`held`).

**What the rules do not know and is done here by way of `own.held`:** the states `drop`, `sits`, `lifts`, and `q.perch_`. `q.F` is each one's own copy of `fly` (its `height` is that of its perch while it sits).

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
| `pack.mjs calm\|meet\|stab\|room\|sky\|table\|read\|wing\|home\|ice [seed]` | the pack of `js/roam-flyer.js` under the real rules, without a browser: who sits where, the beak and him, room between them, blows begun and met, how late one may still get out of a dive |
| `bots.mjs [seed]` | `tools/vista/roam/bots.mjs` with the real table |
| `all.mjs flyer <names>` | `tools/vista/roam/all.mjs`, every weapon and relic, on the real ones |
| `look.mjs`, `ends.mjs <folder>` | stills of the pack; of how they are struck, killed, frozen, held, taken, on foot and in the air |
| `film.mjs one\|two\|three\|four <out.mp4>` | played with real keys and mouse. Needs `MP4_MUXER=<mp4-muxer.js>` |
| `walls.mjs [--calm] [--hunt] [--map f.json]` | how often trunk and wing tips are in something of the place |
| `stab.mjs <out.jpg>` | the stab on foot from four sides in the game's own camera, wind-up to rest |
| `burst.mjs <out.jpg> [--kind flyer\|runner\|dead] [--how fall\|burn\|blow]` | one frozen by the Still Heart breaks: what lies round it afterwards |
| `play.mjs keys <keys.json> --to 45 --film <out.mp4>` | the fight played with real key and mouse events, the same each time. `play.mjs stand\|walk\|roll\|busy --sec 60`: a script at the keys, how often he is met in a minute |
| `rate.mjs <many> <Medium\|High>` | pictures a second |
| `home.mjs [flyer\|flyer_trial]` | let go of on the Court: do they get home and up again, and which sounds were asked for and played |
| `roam.mjs` | the real rules in the real game page, stills or film; `--edge 1`: the ground ends near him |
| `cost.mjs` | 0, 6 and 10 of them at 2560x1440, only on a quiet card. On 2026-12-31, High, card at 0 % before: 6 cost 1.0 ms a picture, 10 cost 1.4 (medians of five turns, which spread over about 5 ms, so take it as "one to two"); script 1.05 and 1.58 ms |
