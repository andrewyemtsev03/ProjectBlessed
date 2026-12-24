# The layout of the open world
The plan of the valley and of everything under it, as plain numbers. No pictures and no models: whatever the game is drawn with later, painting or 3D, it is drawn from this.
- `world.js`: THE LAYOUT. Ground, roads, houses, walls, dungeons, places to fight, chests, shortcuts, rests. In metres; x to the right of the screen, z towards the viewer, h up. Change things here.
- `ground.js`: what one can stand on, by the game's own rule. `model.js`: grey blocks. `map.js`: the plan. `main.js`, `page.html`: walking through it.
- `node layout/check.mjs`: can everything be reached, how long does it take, is there room to fight. Must end with ALL FINE.
- `layout/build.sh out.html`: one page with everything in it (needs esbuild, three and polygon-clipping, see the script). To test: open it with `window.__test = {}` set, then `window.G`.

How it is meant to be played: ferry, crossroads, then any order. Four seals (black farm, stone ring, sunken church, mine), any three open the undercroft below the abbey. The village is the safe middle; every road from it leads to one of the outer lands, and those are joined to each other as a ring.
