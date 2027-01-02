# The second ground under world.html: where it stands (Agent 154, 2 Jan 2027)

**State: both dungeons can be walked in grey, with `?under=1` only.** Doors: `world.html?at=-1628.2,1320.6&under=1` (the Last Step) and `world.html?at=-489,1667.5&under=1` (the Dry Stair). Without it nothing is loaded. How it works, how to dress a stretch and how to open a door: `game/vista/js/wild/README.md`, The ground under the ground.

- All 18 stretches of `stretches.json` stand, joined at their nodes; the two dungeons meet in `open_hand`. The Counterweight sinks (14.6 m in 30 s) with the Rope men on it and comes when it is called. All 18 were walked by his own keys on 2 Jan.
- Files: `js/wild/under.js` (rules, doors, stretches), `gpu/wild/under.js` (drawing, light, lamps), `gpu/wild/under-water.js`, `gpu/wild/under-life.js` (creatures, chests), `js/wild/under-snd.js` (silence, and the hook for voices), `js/deep/net.js` (made by `tools/vista/deep/net.mjs`), `js/deep/grey.js`, `pipe.js`, `swallow.js`, `mouth.js` (the standing wave), `dry-mouth.js`, `pieces.js` (real pieces in a stretch), four marked places in `gpu/wild/main.js`.

## To dress a stretch, step by step

1. **Read its page** in `BUILD.md` (the Swallow is 9), its line in `stretches.json` and its pieces in `assets.md`. Look at it as it is: `world.html?at=-1628.2,1320.6&under=1`, in under the wave. `VISTA.under.down` is the stretch he stands in, `VISTA.under.down.sheet` its line, `VISTA.land.plan(FIGHT.pos.x,FIGHT.pos.z)` where he is on the plan.
2. **Its file** is `game/vista/js/deep/<id>.js`, with `export async function make({land,id,sheet,assets,dress,doors,open,beyond,leads})`, and one line in `STRETCHES` (`game/vista/js/wild/under.js`): `glass_throat:()=>import('../deep/glass_throat.js')`. Until that line is there the grey one stands; the other 17 are not touched by it. What goes in and what comes out is written at the head of `js/wild/under.js`. The Swallow has its module: `js/deep/swallow.js`, the example for all others.
3. **The way.** `way()` in `js/deep/pipe.js` takes the points of the sheet and answers `near`, `floor`, `half`; `mesh(from,to,material)` draws it in any surface of `gpu/material.js`, and its uv are metres (across from the middle, along). Whoever lays real floor pieces leaves `mesh` out and keeps the rest: `ground` and `closed` go on answering. Where a piece lies higher than the line, `ground` has to say so (the Swallow: `hewn`). At a node hold height and width, give `before` and `after` from `beyond(node)`, and let `closed` go on for a metre when `open(node)`: then the next stretch joins without a crack.
4. **Real pieces:** `js/deep/pieces.js`:
   `const K=pieces({land,assets,dress,sheet});root.add(K.root);await K.put('windlass',-620,1600,-20,{turn:30});` and `closed:(x,z,pad)=>edge(x,z,pad)||K.stops(x,z,pad)`. Names: the kit below, everything of the open country's list (`js/wild/dress/kit.js`), or any file under `assets/` (`'shore/stair'`). Places are metres of the plan, `turn` 0 looks at the eye. What stops him and the light copy come along.
5. **Light:** `light(p)` says day, darkness, film and the lamp at his belt; `lamps` is a list as long as you like: the nearest 27 burn, they throw no shadow. Everything else is black, so a landmark wants its own lamp.
6. **Water:** `waters` are level rounds that floor and walls cut, `water(x,z)` what he wades in. `runs` is water that runs down a slope, a stair or a wall (head of `Runs` in `gpu/wild/under-breath.js`): `runs:[{points:[[x,z],..],half:.6,speed:1.6}]` from its head to its foot, it lies on your `ground`; on a wall `{at:(v,w)=>[x,y,z],long,wide}`, as in the Still Water.
7. **Creatures and chests** come from the sheet by themselves. `packs` and `chests` of the module take their place. Rules and bodies are those of the open country.
8. **Sound:** `VOICES` in `js/wild/under-snd.js`. `at.breath` says where the wave is and how the wind blows, `at.runs` the nearest running water.
9. **Nothing over his head** between him and the eye: no ceiling, no near wall higher than a kerb. The eye stands toward +z of a piece with `turn` 0 and looks down at 50 degrees.
10. **Changed the sheet?** `node design/world/deep/check.mjs --write`, then `node design/world/check.mjs` (writes the copy in `design/world/index.html`), then `node tools/vista/deep/net.mjs`. Points of the ways stand in `world.json` and `world-changes.json` too; the checks name what does not fit.

### What is made

`game/vista/assets/world/deep/`, 16 pieces, `kit.json` says size, side and place of each: `cut_wall`, `cut_wall_b`, `cut_wall_slit`, `cut_wall_end` (8 m of dressed wall, 7 m high), `wall_walkers`, `wall_walkers_back` (the carved people), `road_kerb`, `road_kerb_end`, `road_kerb_steps`, `windlass`, `rope_drum`, `haul_rope`, `giant_mould`, `giant_niche`, `giant_niche_b`, `shell_window`. All of it is pale stone for the CARVERS' DEEP, its first four stretches. `<name>_light` beside a piece is its copy for the light and is never set by hand.

**FOR THE BLACK BREATH NOTHING IS MADE YET**, and the Swallow wants these first (`assets.md`): `glass_bed` (15, the bed of black glass with the ribs in it) and `glass_funnel` (16, the drain). Of its two landmarks the last hewn step stands (the Shore's stair, in `swallow.js`); the drain is a grey shape with drawn water in it.

### What is still stand-in at the Last Step

- **The stair behind the wave** is grey: metres 9 to 25 of `way` in `swallow.js`, down to the last hewn step.
- **The rock under the wave's foot**, `foot` in `js/deep/mouth.js`: a grey block, 15 m high, seen only from below. The real one has to begin under the wave's own foot (1.5 m under the floor) and must not reach over the way.
- **Solved, so leave them alone:** the beach from below is broken off along a torn line instead of a cut, its hole and its sea are there, the Breath's wave runs (next part).

### The Black Breath: its wave is there, and what it means for whoever dresses it

Rules `js/deep/breath.js`, picture `gpu/wild/under-breath.js`, numbers the owner's (`js/deep/numbers.js`, sheet `breath`). It comes by itself in all five stretches (`WAVE` in `net.js`): out of the foot of the Gills every 50 s, up to the Last Step at 6 m/s. 6 s before, the wind that blows out of the pipe stops, the dust hangs and is then drawn down, and the lamps lean after it and sink by a third.

- **It goes by the sheet, not by your mesh:** the line, widths and ribs of `stretches.json` and the height of `way()`. A bed of real glass has to lie within about ten centimetres of that, or the water (.9 m, in the Swallow a hand deep) floats or drowns in it.
- **Ribs have to stand where the sheet has them** (`NET[id].ribs`, in metres of the plan), 1.8 m high, level on top for .9 m to each side: there he is safe. So are the rims of the Blisters, the hump in the great blister (`HUMP`) and the island of the Calf's Window.
- **The shining foam in the ribs and the pale veins** are laid on your `ground` by themselves, wherever it is at least a metre high at a rib. Made your own? `foam:false`, `veins:false`.
- **Lamps** of yours lean and sink with it. One that must not: `leans:false` (daylight above power 100 never does).
- **What runs back down** the bed is made for you; `runs:[]` turns it off, or give your own.
- **Not in the Swallow module:** three ribs of the sheet, [-1643,1332], [-1655,1343], [-1652,1357].
- Creatures on the bed lose half their health and are thrown. When the wind stops they stop for a second, run for the nearest rib, hump or rim and wait there until the bed is dry (`js/wild/under-heed.js`; every pack in the stretches of the wave, whatever its kind). Who stands alone (`roam-lone.js`: the Plated One) has to do it by himself. That thieves are deaf for 4 s is not made; `VISTA.under.sea_.B` (`since(s)`, `wind(s)`, `near(x,z)`) says all it would take.
- One clock: the sea at the Last Step goes by the Breath's (`gpu/wild/under.js`: `clock`), above and below. As he comes in it is moved only by whole sighs of 12.5 s, so he meets the first wave somewhere between four and six eighths of the way round the Swallow, or nearer the door if a great breath is just going on as he comes in.
- The standing wave stops him wherever its glass is .2 to 1.5 m over the floor, read from the model (`js/deep/mouth.js`: `bars`); a new sculpt needs no new numbers.

### The ground of the country round a door

`js/deep/opening.js` breaks it off along a torn line, in its own triangles and paint. At the Last Step that is beach, slabs, the hole and the sea with its foam (the place's own pass: `gpu/wild/under-shore.js`); at the Dry Stair earth, loose stones and ferns (`gpu/wild/under-leaves.js`). Where the line may run is worked out by `node tools/vista/deep/over.mjs`: **move the first 40 m of the Swallow's way and you have to run it again** and lay `EDGE` in `mouth.js` anew. `before(door,land,sets)` still gives the beach; whoever writes the real rock hands on its `userData.runs`, `sea`, `rays` and `leaves` as `mouth()` does.

## Next steps

1. **The Last Step:** the door stands under the real wave of black glass (Agent 188). `open` stays false until the Swallow behind it is built and not grey; then it becomes true, on the Director's word.
2. The Dry Stair has its real rock already; the same holds for it.
3. Dress the stretches, one module each, in place of the grey: the steps below. The Swallow first.
4. The voices below (`VOICES`).
5. The Drowned Carver and the Plated One: bodies and fights are still to be made. Then one name each in `NAMES` (`gpu/wild/under-life.js`).
6. The island's two doors, when the Lost Shore stands in world.html.
