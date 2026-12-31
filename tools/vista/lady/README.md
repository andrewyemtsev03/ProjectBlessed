# Our Lady of the Fallen Window

The Drowned Choir boss: blackened armour in a skirt of stained glass, carrying her own severed head. Brought over from the painted game (`origin/feature/bosses-lady-polish`: `game/js/lady.js`, `game/js/lady-look.js`, `game/lady/`). That sculpt came from Meshy (task `01a2a6de-96d2-7461-a1c8-4933b7199a0d`).

| Made here | |
|---|---|
| `game/vista/assets/lady/lady.glb` + `lady.json` | 14.2 MB, 117,044 triangles, 24 clips, standard glTF materials |
| `game/vista/assets/lady/pillar.glb` | 4.0 MB, 73,678 triangles, of which 39,000 are the torn faces that only show once it is broken |
| `game/vista/js/lady.js` | `createLady(ctx)`, `createPillar(ctx)`, `RULES`, `ARENA`, `CLIPS`. No shader code |
| `game/vista/js/lady-gl.js` | glass, coloured light and gaze for the WebGL Vista only. `STAIN` is the sum for light through the skirt, for any renderer |
| `game/vista/lady.html` | viewer: every move, phases, health, pillars, blows |

## Build
`npm install` in `tools/vista` once, then `sh tools/vista/lady/all.sh`.

1. `source.mjs` unpacks the painted sources with `git show` (not in git). `unroll.mjs` lays the skirt out flat; `window/` holds the painter's repairs of that picture.
2. `shape.mjs` sculpt, lead, glass, armour, halo, pillar. `paint.mjs` textures.
3. `build.mjs raw`, `bake.mjs`, `build.mjs web`: the moves are code; bake stores them as clips. **Changed a move in `lady.js`? Bake and build again.** In the clips the cape is stiff; in the game it is cloth.

## Look and test (all out of sight, silent)
- `check.mjs` (parts `a` to `e`, or all): validator, events at 30/60/144 pictures a second, hands on the head, foot, cape, tears, panes, pillars, slope, 80 s of chaos.
- `timing.mjs` runs the painted `lady.js` unchanged beside this one; the result is `timing.md`.
- `shot.mjs` viewer page; `vista.mjs` stills in the real Vista (`--shrine 1`: the shrine; else `choir.js`, a bare test floor that is not a place of the game); `film.mjs --takes all --out <films> --sheets <sheets>`.
- `fight.sh <dir>`: seven fixed moments from the fight's own distance (24 m), for before and after.
- `look.mjs` her moves in her own fight, stepped by hand (`--near 1`, `--feet 1`: how far her foot slides); `play.mjs` a fight with real keys; `same.mjs` is it still the same fight, with the same dice; `cost.mjs` what her light costs. What was polished and why: `POLISH.md`.
- `shots/` has stills and a sheet of moments per attack. The films are not in git: `A:\ProjectBlessed\tmp\greta\films\lady\`.

## Use
```js
const lady = await createLady({assets, ground});     // or {loader}, {gltf}; light:true = real three.js lights for plain scenes
place.lights.push(...lady.lamps);                    // before the World is made
lady.root.position.set(x, y, z); lady.setArena(x, z); lady.enter(world);
lady.pillars = await Promise.all([0, 1, 2].map(() => createPillar({assets, ground})));  // place(x,y,z), enter(world), rise(wait), update(dt), break(dir), sinkAway()
lady.lookAt(hero.root); lady.onEvent(e => {});
lady.play('raise');                                  // returns seconds; event `ends` when over, except loops
lady.setPhase(2); lady.setHealth(.6); lady.flinch(x, z); lady.update(dt);
if (lady.gaze.strength > .05 && lady.inGaze(hero.x, hero.z)) {}   // RULES.regard.burn every RULES.regard.every
```
Chains, as the painted game plays them: seat {to}, raise, blaze, spent | weep | coil, turn, reel | waltz_wind, waltz {chase}, reel | aim, rush {dist}, brake or stagger | aim {chained:true} for the second charge | glint {dir}, glance, reel | loosen, reel | break, then release at the end of phase 2.

The head of `lady.js` describes the plain data (`lamps`, `gaze`, `window`, `head`, `sun`); `CLIPS` has the length and events of every move.

The fight does these itself:
- pools, ground warnings and dust, from the events; `breakPane(id)` when a pane hits the hero.
- pillars: `wear` and `heat` while she looks (`RULES.pillar.wear`), and `e.pillar.break(e.dir)` on `crashes`.
- the floor window at her death: `sun` says how bright and how far.
- the camera: it has to stand about 24 m back, as in the painted game. The default 17 m cuts off her shoulders.

## Light she brings along (WebGL: `lady-gl.js`; another renderer has to do the same)
- `HIGH`: the Vista keeps the moon off everything near a path, so whatever stands higher than the fires was black. The place's own moon, with its clouds and shadows, fades in from .6 to 3.6 m above her feet, on her and the pillars only. The burning skirt also lights the armour from below.
- Every tear in the air (`lady.tears`, with `position`) lights the snow under it and has a halo.
- Loose panes are slabs: `aEdge` on their glass is the colour of the broken edge, black on the faces.

## Differs from the painted game on purpose
- `release`: the head rises along the painted curve. The painted code jumped up at once, faster with more pictures a second. It leaves and arrives at the same moments.
- The halo keeps her facing; the painted one turned to the camera.
