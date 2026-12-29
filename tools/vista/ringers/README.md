# The ringers' gallery: how it is made

The ringing chamber after `design/approved/place-bell-ringers-gallery.png`, with the owner's changes: six ropes, an ordinary timber ceiling, no bells, whole and dry. Files in `game/vista/assets/ringers/`. How it lives in the game: `game/vista/gpu/README.md`, "The ringers' gallery".

`./build.sh` builds everything (about a minute and a half), `./build.sh walls` one part, `./build.sh props` or `ringers` the things in it; then `node ../gpu/bake.mjs ringers`. `env.sh` sets the work folder; packages as for the glassworks (`../glassworks/README.md`), and `numba`, `scikit-image` for Python.

| Script | Does |
|---|---|
| `02_textures.py [name]` | the surfaces out of CC0 photographs |
| `layout.py` | **the plan**: all measures; writes `anchors.json` and the walk mesh, refuses what stands in the fight |
| `10_build.py floor\|walls\|roof\|stair\|loft` (uses `lib.py`) | every board, panel, beam, stone. `loft`: what is seen over a wall that opens for the camera |
| `15_paint.py <part>` | shade, dust, soot over the lanterns, the paths the ringers trod |
| `20_pack.mjs [part]` | writes the glbs. Every picture is in one file only (`HAS` in `pack.mjs`) |
| `props/things.py` | clock, lanterns, benches, rope. Which wheel turns which goes into `props.json` (`clock_frame.works`) |
| `props/ringers.py <who>` | the dead: a body out of rounded forms, clothes cut wide and dropped on it by a small cloth simulation. `props/look.py ringer_<who> out.jpg` shows one in seconds |
| `props/paint.py`, `props/pack.mjs`, `props/place.py` | shade and tarnish, `props.json`, `dressing.json` |
| `25_check.py` | numbers that stand in two places (gaps in the shutters, walls that open, ropes) |
| `90_walk.mjs [walls \| film.mp4] [--strip sheet.jpg]` | walks the hero through all of it, in the game, hidden |
| `95_fight.mjs [stair hang bell walls shrine]` | the Bellwraith's fight here: pursuit, giving up, wounds kept; what swings; his bell on the planks; nobody through a wall; his old place still there |
| `96_film.mjs [secs] [mbps] [folder]` | a film of that fight from the game camera |

## Measures
Metres, Y up, camera toward -Z. Room 21 x 21 with the corners cut off (\|x\|+\|z\| up to 17), ceiling boards at 7.6, beams .46 under it, panelled foot 1.10. Floor for the fight 16 x 16 round the middle; the six hang over it, 4.5 to 7 m from the middle, soles .24 to .86 up, no rope under a great beam (`layout.py` refuses it). Dial 2.64 across, its middle at 4.22. The big lantern burns at 4.25. Behind the walls that open: stone .27 to .98 m behind the boards, cut at 1.06, a store out to 17.4 east and 16.2 south. Arch in the west wall, 2.6 wide, 3.75 high; landing x -11.3 to -15.3, nine steps down to y -1.53, second landing, passage north to a barred door at z -10.6: 30 m from the middle. Camera 41 degrees, 19.5 m, fov 45.
