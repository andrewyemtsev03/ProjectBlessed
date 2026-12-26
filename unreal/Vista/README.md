# Vista (Unreal Engine 5.8)

Open `Vista.uproject`; it opens the level `/Game/Maps/Shrine`. Only one Unreal Editor should run at a time on this PC. The project starts the Unreal MCP server on 127.0.0.1:8000 by itself.

## Play

Press **Play** (Alt+P). WASD walks, Shift walks faster, Esc stops. The figure carries the torch by itself. Keys 1-7 change the view: 1 game camera, 2 blueprint frame, 3 crevasse, 4 wet stone, 5 alcove, 6 mood, 7 fire.

## Import orientation (one rule for every file)

The crew's files are glTF: metres, Y up, camera looks toward -Z, screen right is +X, origin at the centre of the bridge deck top.
Point (x, y, z) in metres becomes (x, z, y) x 100 cm in Unreal:

| glTF | Unreal |
|---|---|
| +X screen right | +X |
| +Y up | +Z |
| -Z away from the camera | -Y |

No extra rotation or scale. A yaw in a glTF layout file becomes minus that yaw in Unreal.

## Bringing in finished models

`unreal/Tools/import_glb.py file.glb [/Game/folder]` makes a Nanite mesh with its own textures and a material instance of `M_Shrine_Prop` (or `M_Shrine_Prop_TwoSided`). Snow, frost, melt and wet stone come on by themselves.

- Snow lies on surfaces that face up, so meshes need sensible normals. Do not model or paint snow into the textures.
- Per material: `Snow Bias` (more or less snow), `Snow Noise Scale`, `Tint`.
- For everything at once, in `/Game/Materials/MPC_Shrine`: `Snow`, `Frost`, `WindDir`, `SnowTint`, `Heat0` (x, y, z in cm, radius: where the fire melts the snow), `GlazeA` / `GlazeB` (ice patches on the paving).
- Heat spots: `Heat0` is the brazier, `Heat1`..`Heat16` the candles and lanterns; list them in `Tools/stage.py`.

## Where the big files go

Drive C: is short of space, so everything that grows stays on A:.

- Shader and texture cache: `Vista/DerivedDataCache` (set in `Config/DefaultEngine.ini`, entries unused for 60 days are removed). Deleting the folder while the editor is closed is safe; the next start is slow because everything is built again.
- Logs, autosaves, screenshots, film frames: `Vista/Saved`. Asset work files: `Vista/Intermediate`.
- Temp files of the tools: `<drive>/ProjectBlessed/tmp/viktor`, set in `Tools/ue.py`.
- Check after an editor start: `Vista/Saved/Logs/Vista.log` must say `Local: Using data cache path` with a path ending in `Vista/DerivedDataCache`, and must have no `ZenLocal` line.

## Tools (`unreal/Tools`, need the open editor)

`look.py` all light, fog and grading values - `scene.py` stone materials and placing - `surfaces.py` surface materials - `fxfire.py`, `fxsnow.py`, `fxmat.py` fire and weather - `game.py` game camera and shot cameras - `walklayer.py` the invisible floor the figure walks on - `play.py shot -o unreal/Shots Game Mood` photographs cameras - `speed.py` frame times.

## Storm night: how it hangs together

- `Tools/stage.py` holds the place of every prop, lantern, candle, crow and plant, in glTF metres. `dress.py clear props chains plants` and `life.py place` put them into the level.
- `Tools/wind.py` is the one wind. Its formula is written once and used by materials, particles and blueprints, so chains, ribbons, flames, snow, lanterns and the cloak feel the same gust at the same moment. Gust fronts roll over the bridge at 9 m/s.
- `Tools/look.py` holds the strength and colour of every light, the fog and the grading. Nearly all light is fire; the moon only touches the far cliffs and peaks (light channel 1).
- `Tools/life.py` builds the living blueprints: `BP_FireLight` (flicker), `BP_Lantern` (swings on its hook and takes its light along), `BP_Traveller` (torch, cloak, footprints), `BP_Crow`.
- `Tools/small_meshes.py` and `blockout.py` make the cloak, hood, sleeves, candle flames and hung chains; `made.py` brings them in.
- MegaLights is switched on in `Config/DefaultEngine.ini`, because about twenty flames cast moving shadows.

Stop playing before running a tool that builds materials: during play the editor does not see existing assets.

`film.py name x,y x,y ... -s seconds` films the game camera into `unreal/Shots` while the figure walks through the points. `peek.py` looks from anywhere, `tele.py` puts the figure somewhere.

In a Niagara system built with `nia.py` keep every emitter on the GPU: only one CPU emitter per system was ever drawn.
