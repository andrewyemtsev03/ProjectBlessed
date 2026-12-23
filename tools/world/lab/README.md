# World lab: how a land is made

Judge every step at the player's camera (`strip.py` in the notes films a run, one frame every 1.5 s), never as a whole map.

| Step | File | Why |
|---|---|---|
| 1. The whole world as one ink drawing | `worldink.py` | Every land does one job for the town, has one ground colour and one layout |
| 2. One land as an ink drawing | `lands.py` | Flat shapes, solid shadows. Say what people do there, what is fun to do there, and where the empty places are |
| 3. The ink at person size | `land.py two <land>` | Then look for things drawn too big and redraw only those: `inkfix.py` |
| 4. Walk map | `readland.py <land>` | Read from the ink, whose flat colours also serve as rules (`fix` in `config.py`) |
| 5. Final painting | `land.py three <land>` | The ink rendered in the town's materials, with restraint |
| 6. Cleaning | `clean2.py <land>` | Holds each ink colour to one painted colour, wipes machine grain, thins lines |
| 7. Loose pieces | `pieces.py`, `atlas.py` | Everything that should move is painted apart and lives in `game/js/lab/` |
| 8. Into the game | `config.py <land> <painting>` | Heights, collisions, places, monsters, moving things |

Rules that held in every test
- "Rich detail" in a prompt is what makes a picture look machine-made. Ask for shapes, shadows and empty places.
- Small things come out two to three times too big. Fix them while the land is still ink.
- Two thirds of each screen is calm ground, clearly lighter or darker than the monsters.
- Block sight, not feet (linen, tall grass), or block feet, not sight (channels you can leap).
- Anything that hides, opens or falls must be alive in the game, not painted.

`game/js/lab/feel.js` is the running: stride, leap, and what the ground does under your feet.
