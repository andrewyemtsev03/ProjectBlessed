# World lab: how a land is made

Judge every step at the player's camera, never as a whole map: `strip.py` films a run, one frame every two seconds, exactly as the player sees it.

| Step | File | Why |
|---|---|---|
| 1. The whole world as one ink drawing | `worldink.py` | Every land does one job for the town, has one ground colour and one layout |
| 2. One land as an ink drawing | `lands.py` | Flat shapes, solid shadows. Say what people do there, what is fun to do there, and where the empty places are |
| 3. The ink at person size | `land.py two <land>` | Then look for things drawn too big and redraw only those: `inkfix.py` |
| 4. Walk map | `readland.py <land>` | Read from the ink, whose flat colours also serve as rules (`fix` in `config.py`) |
| 5. Final painting, straight from the ink | `land.py direct <land>` | One pass, one step finer than ink: thin broken outlines, real material, calm ground |
| 6. Finishing | `finish.py <land>` | Large colours from the ink, detail from the painting, open ground quietened, machine grain wiped |
| 7. Loose pieces | `pieces.py`, `atlas.py` | Everything that should move is painted apart and lives in `game/js/lab/` |
| 8. Into the game | `config.py <land> <painting>` | Heights, collisions, places, monsters, moving things |
| 9. Next to its neighbour | `join.py` | Only a strip between two finished lands is drawn new, in ink first, then painted like any land |

A land is about 70 pictures: 3 designs, 9 at person size, 4 for the walk map, 54 for the final painting. The Coffin Wood took 45 minutes from the first design to playable, trees that fall included.

Test lands in the game: open `index.html?land=_bench/<land>` in test mode, or build the lab page with `page.py`.

Rules that held in every test
- Ink first, but never ink last. Thick black outlines round ground colours look like a cartoon next to the town.
- "Rich detail" in a prompt is what makes a picture look machine-made. Ask for shapes, shadows and empty places.
- Every pass through the painter adds grain. Go from ink to the final painting in one pass, not two.
- Small things come out two to three times too big. Fix them while the land is still ink.
- Two thirds of each screen is calm ground, clearly lighter, darker or duller than the monsters and the hero. If the hero is red, the ground is not.
- Block sight, not feet (linen, tall grass), or block feet, not sight (channels you can leap, cliffs you can jump down).
- Anything that hides, opens or falls must be alive in the game, not painted.
- The painter never keeps a neighbour exactly in place. Cut along the path where its picture and the neighbour agree, not along a straight line.

`game/js/lab/feel.js` is the running: stride, leap, and what the ground does under your feet.

A new land needs one line in each of these: `T` in `lands.py` (what it is), `WHAT` and `MAT` in `land.py` (its materials), `NIGHT` in `land.py` (which night colour each flat ink colour gets), `CALM` in `finish.py` (which ink colours are open ground), `X` in `readland.py` (what can be walked on), and its own function in `config.py`.

`land.py three`, `land.py four` and `clean2.py` are the older, longer way. Do not use them for new lands.
