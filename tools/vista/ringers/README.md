# The ringers' gallery: how it is made

The ringing chamber after `design/approved/place-bell-ringers-gallery.png`, with the owner's changes: ten ropes, an ordinary timber ceiling, no bells, whole and dry. Files in `game/vista/assets/ringers/`. How it lives in the game: `game/vista/gpu/README.md`, "The ringers' gallery".

`./build.sh` builds everything (about a minute and a half), `./build.sh walls` one part, `./build.sh props` or `ringers` the things in it; then `node ../gpu/bake.mjs ringers`. `env.sh` sets the work folder; packages as for the glassworks (`../glassworks/README.md`), and `numba`, `scikit-image` for Python.

| Script | Does |
|---|---|
| `02_textures.py [name]` | the surfaces out of CC0 photographs |
| `layout.py` | **the plan**: all measures; writes `anchors.json` and the walk mesh, refuses what stands in the fight |
| `10_build.py floor\|walls\|roof\|stair\|rim` (uses `lib.py`) | every board, panel, beam, stone. `rim`: the cut stone and sawn posts seen on top of a wall that opens for the camera. Beyond it there is nothing |
| `15_paint.py <part>` | shade, dust, soot over the lanterns, the paths the ringers trod |
| `20_pack.mjs [part]` | writes the glbs. Every picture is in one file only (`HAS` in `pack.mjs`) |
| `props/things.py` | clock, lanterns, benches, rope. Which wheel turns which goes into `props.json` (`clock_frame.works`) |
| `props/ringers.py <who>` | the dead: a body out of rounded forms, clothes cut wide and dropped on it by a small cloth simulation. `props/look.py ringer_<who> out.jpg` shows one in seconds |
| `props/paint.py`, `props/pack.mjs`, `props/place.py` | shade and tarnish, `props.json`, `dressing.json` |
| `25_check.py` | numbers that stand in two places (gaps in the shutters, walls that open, ropes) |
| `90_walk.mjs [walls \| film.mp4] [--strip sheet.jpg]` | walks the hero through all of it, in the game, hidden |
| `95_fight.mjs [stair hang bell walls shrine]` | the Bellwraith's fight here: pursuit, giving up, wounds kept; what swings; his bell on the planks; nobody through a wall; his old place still there |
| `96_film.mjs [secs] [mbps] [folder]` | a film of that fight from the game camera |
| `97_spots.mjs <folder> [south clock behind behind2 west east north ..] [--tier] [--size] [--perf 1]` | stills from the spots of the owner's pictures and at every wall; with `--perf 1` the pictures a second there |
| `99_hang.mjs <out.mp4> [--scenes still,run,blade,toll,near] [--sheet sheet.jpg]` | the dead filmed and measured: run into, struck, tolled at, and how long they go on dangling. `FIGHT_GAME=<older copy>/game` films that one. The models are built straight (`props/ringers.py`); how each hangs is set by hand in `POSES`, `game/vista/js/ringers-limbs.js` |
| `98_clock.mjs` | what the clock says to the sound against what its pendulum, wheel and hand do; a man against a wall |

## Measures
Metres, Y up, camera toward -Z. Room 21 x 21 with the corners cut off (\|x\|+\|z\| up to 17), ceiling boards at 7.6, beams .46 under it, panelled foot 1.10. Floor for the fight 16 x 16 round the middle; the ten hang over it, an outer ring and an inner few, soles .24 to .86 up, no rope under a great beam (`layout.py` refuses it). Dial 2.64 across, its middle at 4.22. The big lantern burns at 4.25. Walls that open are cut at 1.06, and one sees the stone in them, .27 to .98 m behind the boards. Arch in the west wall, 2.6 wide, 3.75 high; landing x -11.3 to -15.3, nine steps down to y -1.53, second landing, passage north to a barred door at z -10.6: 30 m from the middle. Camera 41 degrees, 19.5 m, fov 45.
