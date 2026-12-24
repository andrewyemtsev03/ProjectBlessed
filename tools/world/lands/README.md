# The eight lands (feature/eight-lands)
The open world around the town: ash, quarry, wood, clay, salt, shroud, vigil, long water. Sheet 24576 x 16384, 66.06 px per metre, town in the middle.
How it is made: finished close-up screens per land (`scr.py`) -> the whole world as one plan at 1/6 size (`plan/`, `plan.py`, `wplan.py`, `ring.py`) -> every tile painted at full size from the plan (`tiles.py`) -> mending (`fix.py`), painted rain removed (`rain.py`) -> `wbuild.py data` (where one walks, heights), `wlive.py` (monsters, urns, stones, linen, fires, light), `wpack.py plan`, `wpack.py squares sheet2 n` (pictures and heights the game loads).
Look at mistakes with `aud.py` (what counts as tall) and `wk.py x,y,w,h` (where one may walk). `tour.js` runs past all 42 places with the real controls. The scripts use paths in the build workspace (/home/claude/work); the raw full-size painting is not in git, only the packed squares.
## State, 24 Dec 2026
Done: all lands painted, walkable and connected; tour reaches 42 of 42 places. Hero light, hatching behind things, headstones reworked.
Checked after merging develop: fights in all eight lands, travel to all 17 fires, dying, crow.py 19 of 19, lady.py 24 of 24.
Not checked yet: speed on a real machine, sound by ear, the older tests in tools/tests.
Monsters nearer than 10.5 m to a rest fire were taken out of game/art/land.json by hand (do the same after running wlive.py).
Known: hard horizontal stripes in the reflection shimmer under the Veil; headstones still a bit plain from the side.
