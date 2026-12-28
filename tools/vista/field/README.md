# The burning field: ground and wheat

The place of the Scythecrow's fight, after `design/approved/place-crow-burning-field.png`. Everything in `game/vista/assets/field/` but the props comes out of this folder. Bare, as always: no fire, smoke, light or wind in it.

## One plan, drawn by hand
`plan.py` is the place. It says in metres where the cart drove (four tracks: it came in from the south, others from the farm, it went round and round and tipped over at 9, 2), where the scythe scraped round the post, which stubble was left, where straw and mud lie, how far the fire has eaten in and along which rows it ran on, five lanes through the wheat (the south lane, the farm lane, the foot path the hero came by, where something was dragged off, where somebody ran), twenty places where the wheat lies flat and which way, the last swathe the reapers cut, and the hills. Noise only roughens edges that were drawn. Change something there and run `build.sh`: soil, mesh, wheat, map and anchors all follow.

| Step | What it does |
|---|---|
| `01_download.py` | the photographs (Poly Haven, CC0), into `W/dl`. From `W`: `python 01_download.py "" "dry_mud_field_001:4k,brown_mud_03:4k,farm_soil:4k,burned_ground_01:4k,withered_grass:2k,reed_roof_04:2k"` |
| `layout.py` | `anchors.json` |
| `02_masks.py` | the plan as pictures of the inner square, 15 mm a pixel |
| `03_soil.py`, `soil.sh`, `04_mask.py` | the soil of the inner square, painted once as four 4096 pictures (3.8 mm a pixel, nothing repeats): photographs laid by world position at two angles each, blended by the plan, tens of thousands of single straws drawn on top. And the two that repeat, for under the wheat and far off |
| `10_ground.py` | the ground as a mesh: 4.6 cm between points in the circle, along the furrows outside, wider and wider to the horizon at 420 m. Pits and clods wider than a hand are real height |
| `11_wheat.py` | the wheat stalk by stalk, three levels of each clump, and its one picture (ears and far clumps are photographed from the model itself) |
| `12_stand.py` | the wheat maps, every clump along the drill rows, and the stubble and straw in the circle |
| `20_pack.mjs` | thins the ground, writes the files |
| `22_walk.mjs` | after the last: `node 22_walk.mjs 96` carries the sheet he walks on out over the open field (the pack writes only the circle). Reads the finished files, needs no work folder |
| `27_validate.mjs` | glTF validator, packed and unpacked, and the budget table |
| `30_view.html`, `31_shots.mjs` | a bare WebGL stage with plain warm and plain cold light: `node 31_shots.mjs <folder> game,game_warm,picture ..` (hidden) |
| `40_place_test.js`, `41_game.mjs` | the same in the game's own renderer, hidden: `node 41_game.mjs <folder> mid,entry,top,right,picture,edge [1600x900]`. `LAMPS=26` puts plain warm lamps on the fire ring, `HOUR=22.5` sets the clock (it governs the light), `WARM=1` a warm plain light |

`./build.sh [draft|final] [masks|soil|ground|wheat|pack]` does it all, or from a step on; all of it takes about 15 minutes, ten of them the soil. Work files lie in `W` (`env.sh`), never in the project.

## Files for the renderer
- **`ground.glb`** `ground_nw/ne/sw/se` the inner square of 30.72 m with its own painted soil (`field_soil_nw` ..), `ground_wheat` out to r 64 (`field_soil`, repeats every 2 m, hidden by the wheat), `ground_far` to 420 m (`field_far`), `stubble_circle` and `straw_circle` (`field_straw`, cut out, both sides).
  - `COLOR_0.rgb` tone: shade in ruts and furrows, dimmer under the wheat, strips of far land. Must stay on.
  - `COLOR_0.a` **scorched: 0 untouched, 1 ash.** Not transparency (on `field_straw` it is always 1, because that material is cut out).
  - `_WET` (three.js `_wet`), one number: **0 dry, 1 wet mud.** It has its own attribute because red in `COLOR_0` multiplies the colour.
- **`ground_mask.webp`** the same two and the straw at 15 mm a pixel, for glow and embers: red ash (its edge is exactly the painted one), green wet, blue straw. Covers x and z from -15.36 to 15.36, north up. Not sRGB.
- **`wheat.glb`** `wheat_a` (full), `wheat_b` (short, dense), `wheat_c` (thin, broken), `wheat_d` (tall, hanging ears), `wheat_flat` (trodden), `wheat_burnt` (half eaten); each also `_low` (for the game camera) and `_far` (two crossed pictures). `stubble_a/b`, `stubble_burnt_a/b` with `_low`. One material. Positions are plain metres with no transform on the nodes.
- **`wheat.webp`, `wheat_lean.webp`** the hand-drawn map; **`wheat_stand.bin`** every clump by itself, made from it. **`wheat.json`** says how to read all three. A clump is 20 bytes: x, y, z, rotationY, height, width, lean, burnt, tone, own number, as ten int16 with the scales in the json. Inside a kind the clumps run from the middle outwards, so drawing the first n draws the nearest to the circle.
- **`walk.glb`** walking only. The circle (r 12.0) as it was, and since the field was opened the drawn ground without its single furrows out to r 96; how far he gets is `EDGE` in `game/vista/js/field-edge.js` (55 m), the rest carries the outer belt of wheat. `anchors.json` like the others.

### The bend
Clumps lean to their own +X; `rotationY` in the list already turns that with the wind. Every point carries `_BEND` = root x, root z, t, own number. To bend by an angle:
```
q = position - (rootx, 0, rootz);  a = angle * pow(t, 1.6)
q.xy = (q.x*cos a + q.y*sin a, -q.x*sin a + q.y*cos a)      // towards +X; for another direction turn round the level axis across it
position = q + (rootx, 0, rootz)
```
`angle` = `lean` of the clump + what the wind adds (about 0.05 calm to 0.6 in a gust). The bend is in the space of the clump, before `rotationY`. `30_view.html` does exactly this.

## Notes for the renderer
- **Keep the wheat out of the ray buffer.** `gpu/` copies the triangles of every InstancedMesh without `noShadow` into one buffer; the wheat makes that 298 MB, over the 268 MB a WebGPU buffer may have by default. The same limit hits one InstancedMesh list: drawing all 44,000 clumps as `_low` failed at 272 MB, so change to `_far` from about 30 m. Mark it `noShadow` or give it a pass of its own.
- **Do not flip normals on the back** of wheat and straw. Both sides should be lit the same, or half the far clumps turn black.
- **Char should shine less**: lower the specular by `COLOR_0.a`. Lit from behind, the scorched ring takes a sheen it does not have in the picture.
- **Use the stand list nearest first.** From the game camera 800 to 1,400 clumps are in view; at `_low` that is 270,000 to 515,000 triangles, shadows not counted. The clear edge at r 13 can take a few close clumps (4,700 to 8,800 triangles each) for a low camera; the game camera does not need them.
- The six object names `ground_*` match the loader's word for ground; `stubble_circle` and `straw_circle` are cut out and need no shadow of their own from the game camera.

## Budget
| | triangles | file | textures |
|---|---|---|---|
| shrine: terrain, cliffs, rocks, snow and ice | 334,000 | about 66 MB | about 9 at 4096, the rest 2048 |
| of that `terrain.glb` | 147,000 | 30.7 MB | |
| `ground.glb` | 427,724 | 56.4 MB (51.3 of it textures) | 8 at 4096 (colour and normal of the four quarters), 5 at 2048 (their roughness maps, `field_soil`), the rest 1024 or less |
| `wheat.glb`, all 26 models once | 49,348 | 2.0 MB | 1 set at 2048 |
| `walk.glb` | 38,820 | 0.45 MB | for walking, never drawn |

The four quarters are a quarter million triangles, straw and stubble in the circle 85,000 (they can be left out on weak cards: the soil has painted straw under them). For less memory, `20_pack.mjs draft` writes everything at 2048.

## Proof
`shots/`: `sheet.jpg` beside the approved picture; `game_*`, `entry_*`, `right_*` from the game camera, `close.jpg` from near, `wheat_set.jpg` the models at every level, all under plain warm or cold light; `renderer_*` the same place in the game's own renderer.

## What falls short of the picture
- The picture has giant ears at the bottom edge of the screen. The wheat here is true to size (1.3 m), so the frame of ears is smaller.
- `_far` was matched to `_low` in the game's own renderer (`foliage: .6`; within 3 % by day, a faint step under a night moon). In a renderer without light passing through the straw, as the plain stage, `_far` comes out too bright against a low light, so the wide stills of the stage draw `_low` everywhere.
- The far land is simple: rolling strips, no hedges or woods on the horizon.
- The soil under the wheat repeats every 2 m. It shows only in the lanes.
- Wind and wheat shadows were not tried in the game's renderer, only the lean of the clumps; the bend was tried in the plain stage.
