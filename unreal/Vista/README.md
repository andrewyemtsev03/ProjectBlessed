# Vista (Unreal Engine 5.8)

Open `Vista.uproject`; it opens the level `/Game/Maps/Shrine`. Only one Unreal Editor should run at a time on this PC. The project starts the Unreal MCP server on 127.0.0.1:8000 by itself.

## Play

Press **Play** (Alt+P). WASD walks, Shift walks faster, Esc stops. Keys 1-7 change the view: 1 game camera, 2 blueprint frame, 3 crevasse, 4 wet stone, 5 alcove, 6 mood, 7 fire.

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
- The snow particles use the same wind heading, written at the top of `Tools/fxsnow.py` (change both together).

## Tools (`unreal/Tools`, need the open editor)

`look.py` all light, fog and grading values - `scene.py` stone materials and placing - `surfaces.py` surface materials - `fxfire.py`, `fxsnow.py`, `fxmat.py` fire and weather - `game.py` camera, figure, shot cameras - `walklayer.py` the invisible floor the figure walks on - `play.py shot -o unreal/Shots Game Mood` photographs cameras - `speed.py` frame times.

In a Niagara system built with `nia.py` keep every emitter on the GPU: only one CPU emitter per system was ever drawn.
