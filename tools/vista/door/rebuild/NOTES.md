# The bigger Last Door (SIZE 1.6)

He stands in the game: 6.45 m to the tips of his spikes instead of 4. Every move is worked out in `game/vista/js/lastdoor.js`; there are no recorded clips in the file.

## From the sculpts to door.glb

W is `A:/ProjectBlessed/tmp/door-body`: `W/raw` holds the five Tripo files and what `raw.mjs` unpacked from them. **It is the only copy. Do not delete it**; if it is lost, export again from the numbers below. Node needs gltf-transform, meshoptimizer and sharp in `W/node_modules`, Blender 5.3 wants whole paths.

| Step | Does |
|---|---|
| `node 1_thin.mjs W` | thins the sculpts, keeps their UVs |
| `blender -b -P 2_weights.py -- W` | joints and weights of arm and leg |
| `node 3_iron.mjs W` | hinges, ring, chain link, room of fire |
| `blender -b -P 4_place.py -- W part size` | everything at its place in metres; where every pixel of a picture lies |
| `python 5_paint.py W part` | colour (alpha: when a spot turns to ash), relief, occlusion/roughness/metal, heat of the fissures |
| `node 6_pack.mjs W` | writes `game/vista/assets/door/door.glb` |

Now: 234,678 triangles drawn (28,603 more in coarse bodies for shadows), 16.4 MB. Pictures: leaf and frame 4096 colour and relief, 2048 the rest; arm 4096 colour, 2048 relief, 1024 rest; leg and back 2048, 1024 rest; iron 1024. Before: about 160,000 triangles, 12.3 MB; gate 4096/2048, flesh and oak 2048, iron and gilt 1024.

## The sculpts

Six ChatGPT pictures (`../ref/v2-*.png`), five Tripo generations (image to model, HD v3.5 detailed, 8K colour, PBR, delight), one try and one GLB export each. Seen in `sculpts.jpg`, `leaf-faces.jpg`.

| Part | Triangles | Tripo task | Tripo model |
|---|---|---|---|
| frame | 1,358,532 | 01a2c64a-6796-724d-baf3-b9f5bd400302 | 01a2c64c-6ed1-7a8c-86c6-a85d0a93ae68 |
| leaf (two slabs in one file) | 2,027,488 | 01a2c64a-6ba0-78a8-a8bf-19a10f021e84 | 01a2c64c-cd17-7e6f-852f-3b7e15f6cf5a |
| arm (his WEST = right; the east one is its mirror) | 174,988 | 01a2c64a-724c-72a4-a747-9815466b2f29 | 01a2c64b-f8b6-7410-bf8b-1d96b3a8eb7f |
| leg (his west = right) | 344,082 | 01a2c64a-79c7-7d7b-adaf-c97e93c2f41e | 01a2c64c-7b85-7e55-9e09-a429aae2dee3 |
| back masonry | 1,222,420 | 01a2c64b-1226-72e3-98dd-d23a3abd6606 | 01a2c64d-d9e5-7720-be36-149a01cda595 |

`raw.mjs` turns every part to x = his east, y up, z = forward, about 1 unit high.

- Joints in BLENDER axes of the raw file (blender x = z here, y = x here, z = y here). Arm: shoulder (-.005,-.42,.02) elbow (.015,-.11,-.05) wrist (.043,.235,-.027). Fingers as (y, z, x), knuckle / middle / end / tip: index (.365,.033,.083)(.427,.04,.087)(.457,.037,.06)(.478,.03,.035); middle (.368,-.007,.084)(.433,-.01,.085)(.466,-.013,.06)(.487,-.02,.045); ring (.365,-.045,.082)(.42,-.058,.083)(.455,-.064,.055)(.476,-.07,.035); little (.355,-.078,.075)(.392,-.10,.07)(.418,-.103,.045)(.438,-.107,.02); thumb (.265,.035,.04)(.315,.08,.027)(.355,.098,.022)(.397,.108,.018). Leg (x,y,z): hip (-.107,.01,.48) knee (-.04,.008,.153) ankle (-.10,-.017,-.296) ball (.107,0,-.445) tip (.23,0,-.47).

## Things to know

- West is his right, -X. Arms and legs are worked out for the west side and mirrored.
- The hands hold the rings because they are put there every frame (two bones and a turn of the forearm). Whatever the leaf does, the hand goes with it; `HANDS` has the free poses.
- `node ../check.mjs --from W` plays every state without a browser: times, blows, grip, feet, events, what lies in the ground.
- `../fight.mjs` takes pictures and films of him in the glassworks, without his rules.

## Agreed with Agent 146 (the fight)

- `lastdoor.js` imports nothing of theirs and exports `SIZE=1.6` and a scaled `DOOR`; their numbers live in their own file. `root.scale` stays 1, all data in world metres.
- `play(name,{wind,rest,side,fury,hold,beats,len,back,combo,jam})`: contact falls `wind` real seconds after play, the end `rest` later. Contact in clip seconds today: pull 2.38, kick .95, stamp .92, beam 1.80. A `contact` event on every attack, `d.k={wind,rest}`.
- New states: clap (leaves slam in front, wind 1.0-1.2, rest 1.0), fall (topples forward about the front of his feet, wind 1.25, lies 1.6, rises 1.2, `d.down` 0..1), tear (2.6 s, west top hinge bursts at 1.1, `d.phase=2`), reap (west leaf in hand swept 200 degrees in .35 s, wind 1.1, rest 1.2; `{back:true}` wind .75), brace (wind 1.1, `{hold}`), knock (fist, `{beats}`, event `knocks` 0..2 at hand_east), rage (2.4 s, `d.phase=3`), reel `{len}`. Their order: clap, fall, tear and reap, brace, knock, rage.
- `d.phase` 1..3 set by them, `d.beamRange`, `d.beamAim` {angle, strength} or null. Sockets `hinge_wt/wb/et/eb`; `leaf_west/leaf_east` at the lower free corner, about .3 m up. Events from us: `strains`, `regrips`, `chains`, `heaves`. Half size stays 1.26 x .40, times 1.6. Unknown names must not throw.
