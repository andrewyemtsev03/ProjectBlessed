# Sound workshop of the Vista

- `test.html` listening room with sliders. From the repository root: `npx --yes http-server . -p 8130 -c-1`, then http://127.0.0.1:8130/tools/vista/sound/test.html
- `build.py` makes all files in `game/vista/snd/` and `unreal/Source/shrine/snd/` from the recordings in `sources.json` (archive.org item and file; save each as `<work>/dl/<key>.wav`). `python build.py <work> <repo> [group ...]`
- `check.py` measures the finished files and writes `report.md`.
- `run-test.mjs` drives the listening room in a hidden, muted browser. `node run-test.mjs <folder with playwright-core installed> <out> [state fire events mix misuse]`

Python needs numpy, scipy, soundfile, pyloudnorm and imageio-ffmpeg (which brings its own ffmpeg).
