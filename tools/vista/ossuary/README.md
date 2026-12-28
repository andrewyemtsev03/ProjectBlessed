# The Reliquary Ossuary: how it is made

The bare place of the Bottled Hand, after `design/approved/place-hand-reliquary-ossuary.png`: stone, bones, roots, glass. No light, dust in the air, glow or flame is baked in. Python and Node only.

`bash build.sh` makes the building (about three minutes), `40` to `42` the props (half a minute), `node place.mjs` dresses it (a second). `env.sh` sets the work folder `$W` and Python `$PY` (numpy, scipy, shapely, trimesh, embreex, Pillow, opencv). Node packages in `$W/node`: meshoptimizer, @gltf-transform/core, /extensions, /functions, sharp, gltf-validator, playwright-core.

| Step | Script | Does |
|---|---|---|
| once | `01_download.py "" rock_2:4k,concrete_wall_003:4k,worn_rock_natural_01:4k,rock_surface:4k,rock_face_03:4k,brown_mud_03:4k,bark_willow_02:4k`, run in `$W` | CC0 photographs |
| once | `02_textures.py ashlar`, `flag`, `broken`, `earth`, `bark` | five tiling pictures |
| once | `03_models.mjs`, `04_atlas.py` | the raw Tripo models (`$W/tripo/<name>.glb`, not in the repository) to metres, several levels of detail, and six shared pictures: bone, hand, metal, carved, relief, root. `skull_a_lo`, `_b_lo`, `_c_lo` are Tripo's own low versions with the detail baked in; the stacks are built of them |
| once | `06_stain.py`, `41_webs.py` | the stain of the outbreak; the cobwebs |
| 1 | `layout.py` | **the plan**: all measures; writes `anchors.json` (keeps the blockers) |
| 2 | `10_build.py <part>` | lays every stone, bone and root. Uses the crypt's `../choir/stonelib.py` |
| 3 | `15_paint.py <part>` | dirt and dust as vertex colours; drops what no eye in the room can see |
| 4 | `20_pack.mjs [draft\|final] [file]` | thins and packs; `BUD` is the budget per object |
| 5 | `40_props.py`, `41_webs.py`, `42_props_pack.mjs` | reliquaries, glass and shards, stone feet, bones, cobwebs; writes `props/props.json` |
| 6 | `place.mjs` | **the dressing, by hand**: edit positions here, run it again. Writes `props/dressing.json` and the blockers, and refuses jars that touch, reach into the disc or cover more than the legs of a hero at the edge of the disc |

**Quality pass (one piece at a time, each finished before the next):**
- done: 1 the camera side (balustrade, sunken walk, rocks, carved gate); 2 five great jars `jar_great_grip`, `_press`, `_nailed`, `_pray`, `_spider`, each with another hand, on `pedestal_hero` along the near rim (`back()` in `place.mjs`); 4 the broken reliquary (`centre2`: gold, dark red bed, lion feet) and 26 mm thick curved shards, clear on the broad sides and bright at the rims (`see` in `40_props.py`)
- done: 6 the floor: warm worn paving instead of black slate, few cracks, bone dust in the joints, 14 shards close to the reliquary; the lamps reach in from the rim (`lights` in `js/place-ossuary.js`)
- done: 7 the near rocks: three models of bare broken stone (`ledge_a`, `slabs`, `cliff`), over them single pale roots (`CREEP`, material `ossuary_bark_pale`), bones and splinters; 8 the side cliffs: rock down to the ground at bearing +-135, ledges on the torn wall at +-95 to 115, 28 lamps on the rocks (group `rocks` in `place.mjs`; `SPOTS=1 10_build.py rocks` prints the flat places). These lamps light the rock only and are left out of `lights`
- then: 3 thick lit roots with hair at the edge of the frame; 5 dressing of brick, shelves and near wall
- Tripo models of this pass (19, and 3 for the broken rock) are in the tables of `03_models.mjs`; the ones not used yet belong to the steps above. Look: `node tools/vista/gpu/bake.mjs ossuary`, then `node tools/vista/gpu/shot.mjs` with `QUERY=place=ossuary`.

**Check:** `50_check.mjs` (glTF validator packed and unpacked, disc flat and free, names, holes seen by the fight camera from 24 places, and from the same places how much of the hero is in sight with every glass counted as solid). `count.mjs` lists what stands in the room and its cost.
**Look, all hidden:** `31_shots.mjs <out> all 1600x900`, `32_side.mjs` (the approved picture beside three stills), `sheet.mjs` (single pieces). Stills in `shots/`. `30_view.html?walk` through any static server at the root of the repository: walk through it with WASD, L changes the light. That page is a plain test light, not the game's renderer.

## Measures
Metres, Y up, the camera looks toward -Z. Bearing 0 is the far side, +90 right, 180 the camera; what faces the middle has `rotationY = -bearing`.

| | |
|---|---|
| Fight disc | radius 11, tile tops at y 0 (highest edge 2 cm), narrow edge ring 10.72 to 11.12, looser tiles to 12.8 |
| Low bone shelves | front at radius 12.75, ledge top y 1.28, 0.95 deep |
| Piers | 14, every 20 degrees from -130 to 130, radius 13.18, 1.0 wide, 6.6 high on the far half (`TALL` in `layout.py`), 5.2 at +-110; the outer two are stumps. Carved brackets for a jar: `CORBEL` in `layout.py`, `corbels` in `anchors.json` (`place.mjs` refuses a jar without its bracket) |
| Bays | 13 between them: recess 3.44 wide, springing 3.30, apex 5.35, thin shelves at 2.04, 2.78, 3.52; wall to about 6. Above it, on the far half, free wall arches from pier to pier (`ARCH`, apex 8.6), some broken, and broken ribs that lean in to radius 11.4. 0 is the shrine with the great window, its recess is higher (`SHRINE`: springing 2.60, apex 5.62), 80 a niche, -60 broken open by a root, -100 and +-120 fallen |
| Camera side | balustrade 0.98 high from bearing 131 round to 229 (carved panels with quatrefoils, posts every 10 degrees), behind it a sunken walk with bones (floor y 0.03, radius 13.3 to 14.8), then broken rock with pale roots, bones and lamps (`ROCK`, `CREEP` in `10_build.py`), darker beyond radius 19; nothing there hides more than the hero's legs from the game's camera (pitch 38, 20 m) |
| Top | behind the arches a cliff of nearly black earth up to y 12, a lip of earth at y 11.2 from bearing -103 to 103, outside radius 12; roots hang from it down to y 4.6. Nothing over the disc, open sky in the middle |
| Way in | bearing 180, 2.5 wide, 5 steps of 0.17 to y 0.85, carved gate at z 17.55 (4.5 high, opening 2.5), the cutting ends in a fall of rock at z 20.5 |

## For the renderer
- `floor.glb` `walls.glb` `rim.glb` (earth, roots, broken ribs) are drawn; `walk.glb` is for walking only.
- Materials: `ossuary_ashlar`, `_flag`, `_broken`, `_earth`, `_bark`, `_bone`, `_carved`, `_relief` (window, bay arches, brackets), `_root` in the building; `_metal`, `_hand`, `_glass`, `_web` and some of the first in the props. The same name is the same picture in every file: `_bone`, `_carved`, `_ashlar`, `_broken` can be shared (the largest are in `walls.glb`; `_carved` colour and normal are the same size in both).
- Vertex colours must stay on. **`COLOR_0.rgb`** is tone and dirt in the corners. **`COLOR_0.a` is dust depth:** 0 bare, 1 a soft layer (on the floor: the walked disc is nearly bare, thick at the rim and in the joints). It is not transparency, and not wetness as in the crypt. It is already in the colour; let it also make the surface dull (below).
- **Glass:** `ossuary_glass`, single sided, with an outer and an inner wall (`_low`: outer wall only). KHR_materials_transmission is set but any glass of your own can replace it. `COLOR_0.rgb` tint, `COLOR_0.a` grime: 0 clear, 1 blind.
- `ossuary_web` is a blended two-sided card, 384 triangles in all.
- The earth darkens to almost black beyond radius 19 in its vertex colour: that is the edge of the world, the only darkness that is painted.
- Give the dressed stone `bump:1` like the crypt, if the loader adds relief.

- **Three values that hold under any light** (linear reflectance, about): paving about .07, warm grey (it is the ground everybody is seen against); stone and piers .05 to .06, grey-brown (.6); bone in its shaded stacks .15, ivory (.3); roots .03; earth under .01. `51_values.py` measures them. Change them in `02_textures.py`, `04_atlas.py` and the tones at the top of `10_build.py`, not in the renderer.
- **The sheen of the floor** is in the roughness of `ossuary_flag` (.2 on the high places, .85 in the hollows) and is meant to be dulled by the dust: `roughness = mix(roughness, .95, clamp(COLOR_0.a * 1.5))`, as `30_view.html` does. The walked middle stays polished, the rim is dull. It wants something cold above the open middle to mirror.
- `floor_stain` (`ossuary_stain`, blended, roughness .34) is the tiles' own skin once more, 3 mm higher: the pool, the throws and the drag of five fingers toward the far wall. No vertex colours. Draw it after the floor; hide it if the fight wants a clean floor.
- Suggested dust colour where the renderer adds its own: about (.10,.095,.085) on the floor, (.16,.15,.13) on stone.

## The lists
- `props/props.json`: one entry per piece, name = node name in `file`. `size`, `min`, `triangles`, `low` (name of the light version), `flames` `[{name,pos,candleRadius,flameHeight}]` (pos: end of the wick; also an empty node of that name), `blocks.radius` (only where it stands on the floor), `top` (what a pedestal carries), `kind`, `parts`.
- `props/dressing.json`: `items` `[{prop,file,position,rotation,scale,group,at,unlit}]`, `lights` `[{at,position,flames}]`: the 133 burning lamps of the hall gathered into 18 lights; the 28 of group `rocks` are not among them.
- **To smash a jar:** `jar_great`, `jar_tall`, `jar_crown`, `jar_bell`, `jar_small` have `<jar>_broken` (foot, hand and jagged stump) and `<jar>_shards`: every shard and the lid is a node of its own with its origin in its own middle, sitting where it was in the whole glass. Swap the jar for both and throw the shards; there is no jump.
- **The middle:** `reliquary_shattered` (2.45 m across, blocks radius 1.32) and `reliquary_shattered_shards` (lies flat, blocks nothing), group `centre` in the dressing, `fight.centre_piece` in `anchors.json`. Leave them out if the first blow scatters them.
