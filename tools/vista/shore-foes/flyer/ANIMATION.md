# The Cliff flyer moves: handover

The game's part: `game/vista/js/flyer.js` (the interface, documented at its top), `flyer-pose.js` (limbs, wings, flight, limp), `flyer-clips.js` (the tables of every clip of DINOSAURS.md, section 5), `flyer-alive.js` (weight on springs, breath, eyes, habits). It borrows `Spring` and `Drift` from `scorpion-alive.js`. The body is as it was approved; nothing in `assets/` was changed.

## What whoever drives it must know

- **Move the root yourself.** Strides, leaning, wing beats all follow from how it really goes. On foot the root is on the ground, in the air it is the underside of the belly, on a ledge the ledge.
- **Set `f.ground`**, or it cannot tell how high it is.
- Some clips want to be carried along: `travel(name,t)` metres forward, `height(name,t,{h})` metres over the sand. The yard's `Lead.does()` shows how.
- `lame` is a state (1 left, -1 right), not a clip. From then on it drags that wing whatever it plays on foot.
- Nothing here keeps two of them apart. The yard pushes them away from each other under 3.4 m; the rules must too, the wings are wide.
- `create()` gives the body the `see:'foe'` feel: one that is between the camera and the hero opens round him.
- **The dive's shadow** sharpens on its way down only if the place's sun is wide enough. The desert's `soft` (.003 to .004) gives a crisp edge at every height; the yard uses .018, and the shore's sun should have about that.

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
| `cost.mjs` | 0, 6 and 10 of them at 2560x1440, only on a quiet card |
