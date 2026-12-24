# The monsters' paint

`game/js/finish.js` is the one shader every monster is painted with, except the Bellwraith and the boss, who keep the hero's brush. Iron reflects the night, skin lets light in, cloth and wood drink it, and all of it is rained on. What is special about one monster is written in his own file, in the `finish({ ... })` call.

- `bake.py`: works out from each sculpt how much sky reaches every point, where the edges are worn, where the creases are and what it is made of. Writes `game/<monster>/finish.bin`. Run it again when a model changes. Needs `pip install embreex trimesh scipy pillow`.
- `slim.py`: stores the pictures inside a glb as webp.
- `studio.html`: one monster under still light from any side. Serve the repository root, open `/tools/finish/studio.html#crow` (wheel, crow, hand, door, snail).
- `bestiary.py`: the Bestiary as one HTML file that opens from a double click.
- `python3 tools/tests/monsters.py` looks at the picture itself: a shader that no longer compiles makes its owner invisible without stopping the game.

Each of them alone: `?fight=wheel`, `crow`, `hand`, `door` (`game/js/fights.js`), `lady`. The Grave Snail has a body (`game/js/snail.js`) and no fight yet.
