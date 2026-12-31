# The Bottled Hand

A severed giant hand on its fingers, a living eye in a bottle of green fluid at the wrist. Brought over from the painted game (`origin/feature/enemies-polish`: `game/js/hand.js`, `game/hand/`). That sculpt came from Meshy (task `01a2a6c6-0541-73c6-901c-79de3a927a4d`) and the owner's picked concept, `tools/hand/concept.jpg` on that branch.

| Made here | |
|---|---|
| `game/vista/assets/hand/hand.glb` + `hand.json` | 9.8 MB, 71,495 triangles, 15 clips, standard glTF materials (glass and liquid: transmission, ior, volume) |
| `game/vista/js/bottledhand.js` | the character, `createBottledHand(ctx)`. No shader code |
| `game/vista/js/bottledhand-gl.js` | his surfaces, glass and fluid for the WebGL Vista only; `enter(world)` uses it |
| `game/vista/bottledhand.html` | viewer: every move, caught, missed, cracks, glow, eye, crumbling |

## Build
`npm install` in `tools/vista` once, then `sh tools/vista/hand/all.sh` (about a minute).

1. `source.mjs` unpacks the painted sources with `git show` into `raw/hand/painted` (not in git).
2. `shape.mjs` rounds the sculpt and raises tendons; builds collar, bottle, fluid, eye, stump.
3. `paint.mjs` paints the textures (kept in `raw/hand/tex` until paint.mjs changes).
4. `build.mjs raw`, `bake.mjs`, `build.mjs web`: the moves are code; bake plays the browser module at 60/s and stores the result as clips. **Changed a move in `bottledhand.js`? Bake and build again**, or the clips in the file are old.

## Look and test (all out of sight, silent)
- `check.mjs` validator, events at 30/60/144 pictures a second, nails, joints, fluid, eye, grip, death.
- `timing.mjs` runs the painted `hand.js` unchanged beside this one and prints the table.
- `rates.mjs` how it moves in the real fight, in numbers, and whether the rules are still the same (offline, seconds); `keys.mjs` a fight with real keys; `wins.mjs` how long it lasts and how often a player wins. What they found: `POLISH.md`.
- `shot.mjs` viewer page; `vista.mjs` stills in the real Vista; `film.mjs --take caught|missed|death|run` films it. `shots/` has the results.

## Use
```js
const hand = await createBottledHand({assets, ground});   // or {loader} or {gltf}; light:false = no lamp of his own
hand.enter(world);                                        // WebGL Vista only; push hand.lamp into the place's lights before the World is made
hand.lookAt(hero.root); hand.onEvent(e => {});
hand.play('taps');                                        // returns seconds
hand.play('shut'); hand.play('leap', {to: lastSeen});     // where he was when the eye shut
hand.play('grab', {victim}); hand.play('throw', {travel: true});   // caught
hand.play('stuck'); hand.play('recover');                          // missed
hand.setCracks((1 - hp / 520) * .9); hand.update(dt, {viewer: camera});
```
Without `to`, `victim` or `travel` the caller moves `root`. In `grab` the root stands .72 m behind the victim.

| clip | s | events (s) |
|---|---|---|
| sleep / wake | 4.488 loop / .75 | eye_opens, stands_up |
| idle / scuttle | 6 / 1.2 loop | foot_down {finger, strength} |
| taps | .9 (`quick` .5) | tap {n, finger} .171 .346 .520 .695 .870 |
| shut / leap | .14 / .34 | eye_shuts, launches, lands |
| grab / throw | .62 / .404 | grabs, squeezes, pulls, releases, lands |
| stuck / recover | 1.1 / .25 | stuck_begins, tugs .418 .814, stuck_ends |
| die | 4.2 | dies, bottle_breaks, body_lands, curls |
| carry, hit, stagger | .62 loop, .35, .9 | squeezes, staggers. New: the painted game has none of these |

Sockets: `grip` (what he holds), `bottle`, `eye`, `palm`, `nails[5]`, `chest`.

## Differs from the painted game on purpose
- In the grab the palm faces the victim. The painted code leaned the hand the other way.
- The stride is even before and behind each finger; the painted one kept the nails far in front and stretched the fingers. Same speeds.
