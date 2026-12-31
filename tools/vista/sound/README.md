# Sound workshop of the Vista

`real/real.py <downloads> [sound ...]` cuts sounds from real CC0 recordings (`real/sources.json`: page, author, licence of each) and moves what they replace into `old/` beside them. `heard.mjs shore|lady|hand` plays the real page silently and tells which sounds began.

- `test.html` listening room with sliders. From the repository root: `npx --yes http-server . -p 8130 -c-1`, then http://127.0.0.1:8130/tools/vista/sound/test.html
- `build.py` makes all files in `game/vista/snd/` from the recordings in `sources.json` (archive.org item and file; save each as `<work>/dl/<key>.wav`). `python build.py <work> <repo> [group ...]`
- `python check.py <work> <repo>` measures the browser MP3 files (including loop seams) and writes `report.md`.
- `run-test.mjs` drives the listening room in a hidden, muted browser. `node run-test.mjs <folder with playwright-core installed> <out> [state fire events mix misuse]`

The Sunken Crypt Choir has the same four: `choir.html` (listening room and demo), `build_choir.py <work> <repo> [group ...]` (makes `game/vista/snd/choir/`; the reverb is the group `room_ir`), `check_choir.py <work> <repo>` (writes `report-choir.md`) and `run-choir.mjs <folder with playwright-core installed> <out> [demo room]` (records `choir-demo.wav` and tests the room).

The burning field: `field.html`, `build_field.py <work> <repo> [group ...]` (makes `game/vista/snd/field/`; the echo is the group `field_ir`), `check_choir.py <work> <repo> field` (writes `report-field.md`) and `run-field.mjs <folder with playwright-core installed> <out> [demo wind hero files]` (records `field-demo.wav`, tests the place and that every listed file is there and loads). Both runners share `stage.mjs`.

The glassworks: `glassworks.html`, `build_glassworks.py <work> <repo> [group ...]` (makes `game/vista/snd/glassworks/`; the echo is the group `hall_ir`), `check_choir.py <work> <repo> glassworks` (writes `report-glassworks.md`) and `run-glassworks.mjs <folder with playwright-core installed> <out> [demo room hero glass files]` (records the demo and the breaking glass, checks the place).

The reliquary ossuary: `ossuary.html`, `build_ossuary.py <work> <repo> [group ...]` (makes `game/vista/snd/ossuary/`; the echo is the group `tomb_ir`), `check_choir.py <work> <repo> ossuary` (writes `report-ossuary.md`) and `run-ossuary.mjs <folder with playwright-core installed> <out> [demo room hero glass files]`.

The red canyon court: `court.html`, `build_court.py <work> <repo> [group ...]` (makes `game/vista/snd/court/`; the two echoes are the groups `canyon_ir` and `arcade_ir`), `check_choir.py <work> <repo> court` (writes `report-court.md`) and `run-court.mjs <folder with playwright-core installed> <out> [demo room hero ware files]`. Which square metre is sand is written in `COURT` in `sound.js`.

The ringers' gallery: `ringers.html`, `build_ringers.py <work> <repo> [group ...]` (makes `game/vista/snd/ringers/` from `sources_ringers.json`; the echo is the group `gallery_ir`), `check_choir.py <work> <repo> ringers` (writes `report-ringers.md`) and `run-ringers.mjs <folder with playwright-core installed> <out> [demo room told hero files]`. `play-ringers.mjs <folder ...> <out> [sync | levels | film | replay]` tries it in the game itself: the beats against the pendulum for a minute with every hook and the sound it started, the room's level beside the field's and the shrine's, and a film whose sound is played afterwards by the real `sound.js` from what the picture told it.

Python needs numpy, scipy, soundfile, pyloudnorm and imageio-ffmpeg (which brings its own ffmpeg).
