# The bigger Last Door (SIZE 1.6): where it stands, 30 Dec 2026

**The game is unchanged.** `js/lastdoor.js` and `assets/door/door.glb` are still the old small body. Finished here: the design, the five sculpts, the test tool, the "before" pictures.

## Finished

- Design `../ref/v2-front.png` (ours, not yet shown to the owner) and one picture a part: `v2-frame-front`, `v2-leaf-front`, `v2-arm`, `v2-leg`, `v2-back`. Six pictures painted.
- Five Tripo sculpts (image to model, HD v3.5 detailed, 8K colour, PBR, delight), one try and one GLB export each, no credit figure given. Seen in `sculpts.jpg`, `leaf-faces.jpg`. The files lie OUTSIDE the repository, in `A:/ProjectBlessed/tmp/door-body/raw/` (`*.glb`; `.P .N .U .I` float32/uint32 arrays and pictures unpacked by `raw.mjs`). **Do not delete that folder.** If it is lost, export again:

| Part | Triangles | Tripo task | Tripo model |
|---|---|---|---|
| frame | 1,358,532 | 01a2c64a-6796-724d-baf3-b9f5bd400302 | 01a2c64c-6ed1-7a8c-86c6-a85d0a93ae68 |
| leaf (two slabs in one file) | 2,027,488 | 01a2c64a-6ba0-78a8-a8bf-19a10f021e84 | 01a2c64c-cd17-7e6f-852f-3b7e15f6cf5a |
| arm (his east = left) | 174,988 | 01a2c64a-724c-72a4-a747-9815466b2f29 | 01a2c64b-f8b6-7410-bf8b-1d96b3a8eb7f |
| leg (his west = right) | 344,082 | 01a2c64a-79c7-7d7b-adaf-c97e93c2f41e | 01a2c64c-7b85-7e55-9e09-a429aae2dee3 |
| back masonry | 1,222,420 | 01a2c64b-1226-72e3-98dd-d23a3abd6606 | 01a2c64d-d9e5-7720-be36-149a01cda595 |

- `../fight.mjs`: him in his real fight without his rules, from the game camera or from anywhere. Ran without errors; `before-game/close/side.jpg` are from it (hero 0,3.2; he at 0,-3.2; 22:30; `H.near(3.2,-.2,6.4,34,2)`, `H.near(6.5,1,1.5,36,2)`).

## Next step

Write the assembly: thin the sculpts with meshoptimizer keeping their UVs and maps (no baking should be needed), place them, rig arm and leg, write a new `door.glb`. Then scale and rewrite `js/lastdoor.js`.

Measured or worked out, not yet tried:

- `raw.mjs` turns every part to x = his east, y up, z = forward, about 1 unit high.
- Frame x 6.02, its foot .55 m over the floor: 5.9 m high, doorway about 2.39 x 3.5 m, sill about 1.34 m up, top about 6.45 m. Leaf x 4.15, height x .88; bend its top to the arch above the upper strap. Front slab (greater z) = west leaf. Rear slab turned 180 degrees about y = east leaf: its other face has the rust and is good. Hinges at x +-1.19 in the front plane. Back: keep the rear half only. Arm x 3.6 from a shoulder at (+-1.7, 4.3, 0); leg x 2.2 at x +-1.45, z -.25. Mirror arm and leg for the other side.
- Joints in BLENDER axes of the raw file (blender x = z here, y = x here, z = y here). Arm: shoulder (-.005,-.42,.02) elbow (.015,-.11,-.05) wrist (.043,.235,-.027). Fingers as (y, z, x), knuckle / middle / end / tip: index (.365,.033,.083)(.427,.04,.087)(.457,.037,.06)(.478,.03,.035); middle (.368,-.007,.084)(.433,-.01,.085)(.466,-.013,.06)(.487,-.02,.045); ring (.365,-.045,.082)(.42,-.058,.083)(.455,-.064,.055)(.476,-.07,.035); little (.355,-.078,.075)(.392,-.10,.07)(.418,-.103,.045)(.438,-.107,.02); thumb (.265,.035,.04)(.315,.08,.027)(.355,.098,.022)(.397,.108,.018). Leg (x,y,z): hip (-.107,.01,.48) knee (-.04,.008,.153) ankle (-.10,-.017,-.296) ball (.107,0,-.445) tip (.23,0,-.47).
- Still to be made: hinge barrels, two ring knockers, swinging chains (joints of a second `Bend` in `softs`; at most 128 joints a body, `gpu/bend.js`), a fire room behind the leaves, heat in the cracks (glow picture plus the `paint` hook of `gpu/material.js`), ash in the colour's alpha.

## Agreed with Agent 146 (the fight)

- `lastdoor.js` imports nothing of theirs and exports `SIZE=1.6` and a scaled `DOOR`; their numbers live in their own file. `root.scale` stays 1, all data in world metres.
- `play(name,{wind,rest,side,fury,hold,beats,len,back,combo,jam})`: contact falls `wind` real seconds after play, the end `rest` later. Contact in clip seconds today: pull 2.38, kick .95, stamp .92, beam 1.80. A `contact` event on every attack, `d.k={wind,rest}`.
- New states: clap (leaves slam in front, wind 1.0-1.2, rest 1.0), fall (topples forward about the front of his feet, wind 1.25, lies 1.6, rises 1.2, `d.down` 0..1), tear (2.6 s, west top hinge bursts at 1.1, `d.phase=2`), reap (west leaf in hand swept 200 degrees in .35 s, wind 1.1, rest 1.2; `{back:true}` wind .75), brace (wind 1.1, `{hold}`), knock (fist, `{beats}`, event `knocks` 0..2 at hand_east), rage (2.4 s, `d.phase=3`), reel `{len}`. Their order: clap, fall, tear and reap, brace, knock, rage.
- `d.phase` 1..3 set by them, `d.beamRange`, `d.beamAim` {angle, strength} or null. Sockets `hinge_wt/wb/et/eb`; `leaf_west/leaf_east` at the lower free corner, about .3 m up. Events from us: `strains`, `regrips`, `chains`, `heaves`. Half size stays 1.26 x .40, times 1.6. Unknown names must not throw.
