# The eight lands (feature/eight-lands)
The open world around the town: ash, quarry, wood, clay, salt, shroud, vigil, long water. Sheet 24576 x 16384, 66.06 px per metre, town in the middle.
How it is made: finished close-up screens per land (`scr.py`) -> the whole world as one plan at 1/6 size (`plan/`, `plan.py`, `wplan.py`, `ring.py`) -> every tile painted at full size from the plan (`tiles.py`) -> mending (`fix.py`), painted rain removed (`rain.py`) -> `wbuild.py data` (where one walks, heights), `wlive.py` (monsters, urns, stones, linen, fires, light), `wpack.py plan`, `wpack.py squares sheet2 n` (pictures and heights the game loads).
Look at mistakes with `aud.py` (what counts as tall) and `wk.py x,y,w,h` (where one may walk). `tour.js` runs past all 42 places with the real controls. The scripts use paths in the build workspace (/home/claude/work); the raw full-size painting is not in git, only the packed squares.
## State, 24 Dec 2026
Done: all lands painted, walkable and connected; tour reaches 42 of 42 places. Hero light, hatching behind things, headstones reworked.
Not checked yet: fights in every land, map screen and fire travel, dying and waking at a fire, speed on a real machine, sound by ear, the older tests in tools/tests.
Known: hard horizontal stripes in the reflection shimmer under the Veil; headstones still a bit plain from the side.
