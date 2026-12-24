# The Drying Yard
The one place in the game now. The old town, the eight lands and the Drowned Choir are gone from the game (they are in git, last on develop at 5048789). One loop: entrance court, the long lines, up to the kettles, down to the rinsing pool, back through the gate.
1. `gcc -O3 -march=native -fopenmp -shared -fPIC scan.c -o /tmp/scan.so`, then `yard.py`: the place as geometry, drawn through the game's camera. Change walls, floors, stairs HERE.
2. Play it grey: `pack.py` without a picture. Only go on when it is good to walk and fight in.
3. `paint.py whole abcd`: four paintings over the grey model, pick one. `paint.py full b`: the same at full size, tile by tile.
4. `pack.py picture/full.webp`: the game's files (game/art). Cloth, lamps, monsters, gate, crows and names stand in `data()`.
The painter follows the model, but not everywhere: `check.py` draws the outlines over the finished painting. Where they part, trace the paint into `build(True)` in yard.py, or the hero will stand on walls.
The Lady and the Scythecrow fought in the Drowned Choir and have no arena at the moment (scene.js, `land.D.choir`).
5. `walk.py` checks every place the hero can reach (inside a thing, on a low wall, over a high edge); all must be 0. `mend.py` repaints small flaws in the finished picture.
