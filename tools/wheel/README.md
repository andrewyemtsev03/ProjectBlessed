# Broken Wheel

Serve the repository root with `python -m http.server 8123` and open [the wheel preview](http://localhost:8123/tools/wheel/).
The viewer loads the game asset and timing file directly. For an offline copy, run
`python tools/wheel/pack.py Broken-Wheel.html`.

- Use **Face** to inspect the captive and **Hold pose** to freeze him. Drag to orbit and scroll to zoom.
- **Play roll** starts Last Revolution. Use **Isometric** to see the path, click a point to test clearance, or scrub the timeline.
- Run `node tools/tests/wheel.mjs` to check the exported rig and timing.

The 145k triangle GLB has one attack and one idle. Loop Captive while the wheel is stationary.
Last_Revolution contains root motion on Track, with the torso bracing and recoiling under the Rim joint.
The skinned mesh and skeleton share Track as their moving parent. Transform the whole scene to place an instance.
The viewer supplies sparks, sound and warnings. The fight is in `game/js/broken-wheel.js`; he has no place in the world yet.

**Fight him:** serve `game/` and open `http://localhost:8123/?fight=wheel`. He stands alone in the Drowned Choir, R starts over, nothing is saved.
Health, damage, speeds and how long he stays down are in `WHEEL` at the top of that file. He hunts and charges freely, so the game does not use the preview's fixed bend (`js/wheel.js` is only for the preview).

His sounds are mixed from recordings by `sounds.py`; the source library and its terms are named there. There are three complete sets (`wa*` iron, `wb*` oak, `wc*` weight) until the owner picks one: keys 1, 2, 3 in the test fight. Then delete the other two, `voices` in `scene.js` and `BrokenWheel.voice`.

The committed GLB is ready to view. To rebake, use Python with NumPy and the original GLB from
Meshy task `01a2a3bb-3037-7127-8096-7dd793520304`.
Run `python tools/wheel/bake.py meshy-93520304.glb game/wheel/Broken-Wheel.glb` from the repository root.
The joint masks and pivots in prisoner.py are specific to this sculpt.
