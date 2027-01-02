# Credits: the Drowned Steps

Everything here is written by the scripts in `tools/vista/steps/`, but for the two walls, the Last Step and the standing wave: those are `tools/vista/green/`'s.

| What | Licence | Source |
|---|---|---|
| The lie of the land, the sea floor, where one can walk, what stands and grows where (`land.bin`, `wild.bin`, `walk.glb`, `things.json`, `plants.json`, `anchors.json`) | the studio's own | drawn by hand as numbers (`plan.mjs`, `things.mjs`, `plants.mjs`) after `design/world/first-green/BUILD.md` |
| The carved slabs of the landing, five kinds (`slabs.glb`) | the studio's own | painted with ChatGPT (`make_image`), each a second time for its heights, and made into stones by `props/slabs.py` and `props/pack.mjs` |
| The two carved walls and the black glass mouth of the Last Step (`frieze.glb`, `laststep.glb`) | the studio's own | carved by hand as numbers, every limb and wave a solid, after the paintings in `tools/vista/steps/art`: `tools/vista/green/steps.py` with `steps_mouth.py`, packed by `tools/vista/green/steps.mjs` |
| The standing wave of black glass beside the mouth (`standing_wave.glb`) | the studio's own | sculpted by hand as numbers, pictures included (`tools/vista/green/steps_wave.py`, `steps_wave.mjs`) |
| The flight of the great stair (`flight.glb`) | the studio's own | fourteen steps cut out of the sculpt of the Lost Shore's temple stair (Tripo, listed in `tools/vista/shore/TRIPO.md`) |
| The white sea birds and the fern's tip they carry (`birds.webp`) | the studio's own | painted with ChatGPT (`make_image`, `tools/vista/steps/art/birds.webp`), made ready by `props/birds.py`; the bird itself is bent in `js/steps-birds.js` after outlines read off the painting |

No Tripo generation was spent on this place.

Walls, paving, roots, mangroves, hull, baskets and tools are the green region's kit (`assets/world/green/`). Rock, sand, leaves, foam and small waves are the Lost Shore's (`assets/shore/CREDITS.md`), the floor of the forest is the open world's. They are used from there and not copied.
