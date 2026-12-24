# Bottled Hand

**Fight it:** serve `game/` and open `http://localhost:8123/?fight=hand`. It stands alone in the Drowned Choir, R starts over, nothing is saved. It has no place in the world yet.
Health, damage, reach and all timings are in `HAND` at the top of `game/js/hand.js`.

Concept (`concept.jpg`): no. 20 in Bestiary II (The Glassworks), ChatGPT Images, picked by the owner on 24 December 2026. The painting shows six fingers; the model has five.

- Eye contact: five nails tap in turn (0.9 s) and a green iris on the ground follows you. The pupil snaps shut, the mark burns orange and no longer moves, and it leaps there. Move when the eye shuts, not before. Behind a wall it jumps at the place it last saw.
- Caught: held for 0.62 s, bitten once and thrown. A roll passes through the landing.
- Missed: nails stuck for 1.1 s, the bottle tips over towards you, and it takes half again. This is the opening.
- Not in the concept, added for the fight: below half health a first miss does not stick. It taps again, faster, and springs once more.

`bake.py` gives the Meshy sculpt (task `01a2a6c6-0541-73c6-901c-79de3a927a4d`, 30,000 triangles, made from the concept with bottle and background cut away) 17 joints and writes `game/hand/`. Bottle, fluid and eye are built in `hand.js`. The fingers are not animated by hand: every nail is given a place to stand and the joints find their way to it.
`sounds.py` cuts the sounds from the CC0 recordings in `src/` and from what is already in `game/snd`.
`python3 tools/tests/hand.py` plays the rules against the running game.

To hand the fight to someone as one file that plays from a double click: `python3 tools/fight/pack.py hand Play-Bottled-Hand.html`.
