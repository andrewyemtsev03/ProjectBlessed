# The sundial (place `sundial`)

Files: `js/place-sundial.js` (the place), `js/sundial-ground.js` (heights, `verge`), `js/sundial-ruins.js` (hand, columns, bones: a neighbour's), `gpu/sundial.js` (sun, hours, dust), `gpu/sundial-paint.js`, `gpu/wgsl/sundial-thru.wgsl`, `gpu/baked/sundial.bin`, `assets/sundial/`.

- `node tools/vista/sundial/floor.mjs` draws the pavement again (about a minute; wants `sharp`).
- `node tools/vista/sundial/bake.mjs` after ANY change to ground, ruins or their colours, else the place loads slowly and lights itself from old shapes.
- `node tools/vista/sundial/shot.mjs <dir> entry back out` pictures, `HOUR=12` at another hour. `walk.mjs` walks it. `measure.mjs` costs (`DIRECTOR_BENCHMARK=1`) or restlessness (`STIR=1`).
- `RUINS=<folder like game/vista>` takes the ruins from elsewhere while they are not in this copy.

Things that cost time to find:
- `room.min[1]` is .55 on purpose. Lower, and the lowest cells along the edge of the light grid lie wholly under the sand: hollows beyond it show dark squares. At 1.4 to 1.6 m a point lies in the pocket under the palm, and it glows red.
- Crests far out need rings close together and rounded edges (`e` in `dune`), or they turn into a row of bumps.
- Every visit begins at 17:30 and the clock creeps; N still turns the hour.
- The sand comes in slices (`slices` in `place-sundial.js`), none over 30,000 triangles: a bigger mesh round the camera is cut into 5 m blocks and costs 60 ms of script a picture. Each slice starts its triangle list elsewhere (else all share one baked coarse form) and has a skirt (else cracks). `prof.mjs` shows where script time goes.
- Low kerbs are stepped over: `ruins().walk` lays unseen ramps on them.
