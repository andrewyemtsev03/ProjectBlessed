# The Thorn-iron blade, from Tripo

`game/vista/assets/weapons/thornblade.glb`: 33,970 triangles, one 2048 set of maps, 4 MB. Frame, length, materials (`thorn_iron`, `thorn_hide`, `thorn_heart`, the last with the glow) are those of the hand-built one, so no code changed.

**To put the hand-built one back:** copy `tools/vista/hero/src/thornblade-hand.glb` over it. `tools/vista/hero/thorn.mjs` writes the hand-built one to the same place: running it replaces this one.

## Generations

All HD v3.5, detailed geometry, 4K texture, PBR, delight. Pictures in `ref/`, painted with the studio's `make_image` after the approved one; results in `shots/generations.jpg`, top to bottom.

| | From | Result |
|---|---|---|
| A | the approved picture itself | closest to it, but the gaps are closed: a solid slab from above |
| B | `front-grown.jpg` | same, broader ember |
| **C** | `front-open.jpg` | **used.** Real gaps, sharp barbs, a clean back. Tripo model `01a2b658-6905-70ab-8210-90464526cdc4` |
| D | `front-open.jpg` + `back-open.jpg` | rounder and deeper, white scars in the texture along the back |

`front.jpg` (symmetrical) was only a step towards the others. Nothing but pictures was sent.

## Again

Python 3.11 with `bpy==4.5.4 numpy scipy pillow xatlas`; `HERO_MODULES` = a folder with the node_modules of `tools/vista/package.json`. Export from Tripo as GLB, 4096.

```
node plain.mjs export.glb c.glb             unpacked, for Blender
node thin.mjs c.glb c-low.glb 34000         3.4 million triangles to 34 thousand
python bake.py c.glb c-low.glb bake         into his hands' frame, bolder, unwrapped, baked (1 min). WIDE, IRON, EMBER: how much
node finish.mjs bake                        iron, hide, ember and their surfaces; writes the game's file (13 s), or a second argument's. METAL, IRON, WORN, GLOW: how much
node hand.mjs out a=a.glb b=b.glb            any models in his hands on gpu-weapons.html, the same pose and moment for each
```

- `bake.py`: the hilt slimmed to 41 mm for his fists and centred on the grip; the blade 1.32 x as wide, branches 3 mm thicker all round, the ember 2.5 mm thinner. The hilt keeps his grip only: the guard starts at y .10.
- `finish.mjs`: Tripo's colours only say where it is worn and where the ember is. The surface is laid in space over them, colour, roughness and normals from the same height: hammer dents, grain, pits, three faces to a side with a ridge between. See below.
- `look.py` any model from five sides; `shots.mjs` any model in the real place, close and in every strike, fire and dark; `pages.mjs` both WebGPU pages, errors and stills; `sheet.mjs` puts pictures together.
- `thick.py` measures how bold a model is.
- On the fight pages a weapon has to go through `enterItem(VISTA.world, item)` before `hero.hold`, or it is drawn black (true of every weapon; `weapons-fight.js` does it).

## The surface

| | Now | Why |
|---|---|---|
| iron, body | colour .028 (`IRON`), metal .25 (`METAL`), rough about .56 | a skin of scale. As bare metal (.8) it has nothing to mirror at night and is a black hole. From .05 up it looks like horn or wood beside a lantern and is lost on the stone |
| ridges, barbs, old edges | colour .48 (`WORN`), metal 1, rough .30 | what makes the form readable; broken up, never a clean line |
| pits | a fifth of the body's colour, rougher | up to 5 mm across, so they still show from close by |
| ember | seam 2 to 7 mm across (`SEAM`), a thinner strand beside it, hot in places, nearly out in others; strength .52 (`GLOW`) | almost no blue: blue is what made it pink. The game multiplies it: about 2.3 at rest in shade, 5 beside a fire, 11 to 22 in a blow |

The pink in a blow is not the model: the streak and the lamp of the blade take their colour from `weapons.json` (`glow.color`).

## How bold

Wren measured that it must be 1.6 to 1.7 times as thick as the hand-built one to read from the game camera. `thick.py`, in mm:

| | One branch (median) | Iron across | Outline | Iron in the outline |
|---|---|---|---|---|
| hand-built | 29 | 126 | 167 | 75 % |
| **this one** | **53** (1.8 x) | 233 | 324 | 72 % |
| `IRON=.0062 WIDE=1.40` | 64 | 266 | 347 | 77 % |
| `IRON=.0095 WIDE=1.50` | 79 | 305 | 377 | 81 % |

The two bolder ones were tried in the game by the lantern: no easier to see, and the gaps begin to close. Right under a lantern the iron looks brown; with its colour set to pure black it looks nearly the same, so darker iron would not help there.

`shots/`: `surface-near.jpg`, `surface-game.jpg` (before and now, in his hands, by the fire and in the dark), `surface-approved.jpg` (beside the approved picture, neutral light). With the earlier, flat black surface, kept for the shape: `close.jpg` (approved, hand-built, now), `game-camera.jpg` (cut out at the size of the screen), `weapons-page.jpg` (above hand-built, below now, enlarged), `generations.jpg`, `lantern-and-shade.jpg` (left hand-built, right now, `gpu-weapons.html`, enlarged twice).
