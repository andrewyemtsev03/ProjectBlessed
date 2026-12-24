# The Drying Yard
The one place in the game now. The old town, the eight lands and the Drowned Choir are gone from the game (they are in git, last on develop at 5048789). One loop: entrance court, the long lines, up to the kettles, down to the rinsing pool, back through the gate.
1. `gcc -O3 -march=native -fopenmp -shared -fPIC scan.c -o /tmp/scan.so`, then `yard.py`: the place as geometry, drawn through the game's camera. Change walls, floors, stairs HERE.
2. Play it grey: `pack.py` without a picture. Only go on when it is good to walk and fight in.
3. `paint.py whole abcd`: four paintings over the grey model, pick one. `paint.py full b`: the same at full size, tile by tile.
4. `pack.py picture/full.webp`: the game's files (game/art). Cloth, lamps, monsters, gate, crows and names stand in `data()`.
Because the painting is made over the model, walls, heights and hiding are exact. Never paint first and guess the ground afterwards.
The Lady and the Scythecrow fought in the Drowned Choir and have no arena at the moment (scene.js, `land.D.choir`).
