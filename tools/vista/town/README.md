# The bridge town: the square and the lift

Open it: `gpu-fight.html?place=town`. Nobody to fight. He begins a few metres in front of the lift. Target picture: `design/approved/town-lift-in-play.png`. Plan: `design/world/town.json` (origin: middle of the lift, +x east, +z south, paving at y 0, bearings in degrees from north).

## What is where

| File (in `game/vista/`) | What |
|---|---|
| `js/place-town.js` | puts it together: houses, stalls, parapets, chains over the arms, birds, light, where the camera leans |
| `gpu/town-lift.js` | the lift. Everything that will go down with it hangs in the group `plate`; chains, pedestals, headframe and cage stay |
| `gpu/town-bridge.js` | the square and five arms on their piers; where he may walk |
| `gpu/town-gorge.js` | walls, river, crags, falls, the two overflows beside the lift |
| `gpu/town-paint.js`, `gpu/town-shapes.js` | the surfaces; the little kit the shapes are made with |
| `gpu/town.js`, `gpu/wgsl/town-*.wgsl` | the light of the day, the mist in the gorge |
| `assets/town/` | 17 sculpts and the five textures |

Sizes: platform 14 m across, flush with the paving, and he can walk on it; bars, locks, hub, pedestals and cage are solid. Everything is even, as the owner asked: five arms 72 degrees apart (6, 78, 150, 222, 294) and all alike, 12 m clear between the fronts; the square is round all the way (edge at 22.4 m); every row stands on the same footprints (`ROWS` in `town-bridge.js`: 12 m for two houses, 6 m deep, from 29 m out), ten metres high across from the eye, roofs 2.2 m over the paving on its side. Four equal halls stand between the arms (`HALLS` in `place-town.js`), the fifth side is open towards the eye. One looks down between the halls and the first houses, and over the open side. Each arm can be walked to 36.8 m, where a chain hangs across. The river is 46 m down.

## Build it again

1. A picture (`art/`, painted with ChatGPT) becomes a sculpt in Tripo (image to model, v3.5, detailed, with PBR); export as glb.
2. `node tools/vista/shore/props/raw.mjs <raw>/<name>` unpacks it, `node tools/vista/town/thin.mjs <raw> <name>` thins it and writes `assets/town/<name>.glb`. Sizes are in `fit.mjs`.
3. `stuff.mjs` makes the textures out of the painted ones in `art/`.
4. After anything has moved: `node tools/vista/gpu/bake.mjs town`. Without it the page works but takes about 25 s to open instead of 7.

To look: `try.mjs <picture.jpg> [view]` draws the shapes without a browser in 4 s (`--list` the views, `--feet` the numbers for FOOT in `town-haze.wgsl`, needed whenever a fall moves). `look.mjs <folder> [x,z,yaw ...]` takes stills in the running game. `walk.mjs <picture.png>` walks him against the lift, the parapets and a chain. `peek.mjs` and `sheet.mjs` show single sculpts.

## Tripo: 17 generations, one for each sculpt

| Sculpt | Model |
|---|---|
| lock-gear (east) | 01a2d2c6-888a-7472-912e-aada2194bf80 |
| lock-globe (south) | 01a2d2c6-76bd-73c6-939e-95e19f5643be |
| lock-griffin (west) | 01a2d2c7-1b78-7491-bdd6-afb14fe9b857 |
| lock-spire (shore) | 01a2d2c5-a2f7-7094-814f-8e369525f915 |
| lock-veiled (north) | 01a2d2c6-9634-7a4e-a9af-ddd0abf854ce |
| pedestal | 01a2d2c6-95ce-72e7-99a4-1745341e694b |
| hub | 01a2d2c6-0fa0-7ed3-821b-30366c5f5f3e |
| bar | 01a2d2c5-22ea-7b39-926e-e1f88f2c8386 |
| house-timber | 01a2d2c7-4af7-72b8-9ca4-0d0eb3d53e3e |
| house-stone | 01a2d2c7-8a92-74b9-a445-9e36a7921cd0 |
| house-gallery | 01a2d2c7-d1e1-7997-9d9c-c997205b40b0 |
| house-low | 01a2d2ca-22fd-78ec-bfab-e4d6ebe9ea45 |
| house-guild (the four halls) | 01a2d2e7-2204-701f-9230-e65214c85636 |
| parapet | 01a2d2c5-a301-71c4-87b9-4957a1890e78 |
| stall-fruit | 01a2d2cb-47a2-7799-8474-3f7f0fa66dd5 |
| stall-copper | 01a2d2c9-eaa1-7174-a627-f1d7b210edee |
| winder | 01a2d2c6-4b43-7eed-8c62-d41dfc7d0d29 |
