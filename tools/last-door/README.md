# The Last Door

Serve the repository root with `python -m http.server 8123` and open [the preview](http://localhost:8123/tools/last-door/). Select Cycle for the release, missed grab and slam. Drag to orbit, scroll to zoom and press Space to pause.

The preview reads [the animated GLB and combat JSON](../../game/last-door/) directly. The model uses metres, Y up and +Z forward. West is screen left when facing the doors.

The GLB includes Idle, Open, Close, Struggle, Admit_One, Hinge_Kick_West, Hinge_Kick_East and Last_Light. The viewer adds volumetric lighting, particles and ground warnings. The JSON describes proposed attack windows and hit volumes. Spawning, damage and AI are outside this preview.

The viewer uses the game's Three.js modules with a local Three.js r160 GLTFLoader. The loader includes its MIT license and the draw-mode helper from BufferGeometryUtils.

## In the game

`game/js/door.js` is the enemy. It loads `door.json` and the small `t*.webp` textures, not the GLB. After changing the GLB, run `python3 tools/last-door/pack.py` from the repository root. `python3 tools/last-door/sounds.py` makes his sounds. `python3 tools/tests/door.py` plays the fight against port 8123.

He stands at the sealed gate above the Cathedral Steps (`DOORS` in `js/scene.js`) and sleeps until struck. Unlike the preview's proposal he can turn and walk a few steps, but he stays within 5 m of home.

The sounds are cut from real recordings (Kenney, CC0, kept in `src/`) by `sounds.py`. It needs ffmpeg.
