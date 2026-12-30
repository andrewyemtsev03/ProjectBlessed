# The ruins round the sundial: how they are made

The buried hand, columns, frieze stones and bones of the sun arena. Python and Node, everything on the processor, no browser. `source env.sh` first: it names the work folder `$W` and the tools.

| Step | Does |
|---|---|
| `$PY tex.py` | the skin of the stone from two CC0 photographs |
| `$PY sculpt.py all` | cuts every piece as a solid volume (`sdf.py`), `coarse=2` for a quick look; one piece: its name |
| `$BPY bake.py <piece> ..` | light version, unwrapped, with colour, direction and shelter of the fine one. Triangles and picture sizes at its top |
| `node pack.mjs [piece ..]` | writes `game/vista/assets/sundial/ruins/*.glb` |
| `node check.mjs [ground.js]` | runs `game/vista/js/sundial-ruins.js` on the real files: nothing floats, nothing nearer than 13.2 m, way out clear, gaps at least 3.5 m or none. `LISTALL=1` tells of every piece |
| `$BPY look.py`, `$BPY scene.py` | hidden stills of one fine piece, or of the whole ring (after check.mjs) in plain sun. Not the game's renderer |

The colossal hand and its fallen fingertip have a file of their own, `hand.py`: chains of joints, cut into courses and blocks along their own length, with the carving (`carve`, `sunband`), the masonry (`masonry`) and the wear (`weather`) laid over them. `$PY peek.py out.jpg w h cam target fov` shows the volume in half a minute without cutting or baking it. `bake.py hand` leaves out what lies deeper than .6 m in the sand and wants `$W/layout.json`, which `check.mjs` writes. The sand that lies on the hand is its vertex colour; the low mounds at its feet are `banks()` in `js/sundial-ruins.js`, drawn and walked on.

Where a piece stands is the hand-written `LIST` in `game/vista/js/sundial-ruins.js`. Run `check.mjs` after every change there. What blocks the way is `ON` in the same file.

Low kerbs do not block: they stand in `OVER`, not in `ON`, and `R.walk` gives ramps over them for `place.walk`.

Stills in `shots/` come from the game's own renderer (the arena's `tools/vista/sundial/shot.mjs`); only `carving.jpg` is a plain still of the bare stones before they are sunk into the sand. After a change of shape or place the arena must be baked again: `node tools/vista/gpu/bake.mjs sundial`.
