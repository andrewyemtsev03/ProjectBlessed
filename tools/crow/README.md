# Scythecrow

**Fight him:** serve `game/` and open `http://localhost:8123/?fight=crow`. He stands alone in the Drowned Choir, R starts over, nothing is saved. He has no place in the world yet.
Health, damage, reach and all timings are in `CROW` at the top of `game/js/crow.js`.

- Harvest turn: he drills in, the ring fills, he turns once. Steel cuts between the pale inner circle and the dashed outer one. Under the hat is safe. Then the stake is stuck and he takes half again.
- False harvest: the hat drops, the blades fold, he leaps. Straw marks the landing, which hurts, and a quicker turn follows.
- Below half health he leaps straight from the first turn into a second.

`bake.py` gives the owner's Meshy sculpt (sized download, task `01a2a334-2386-777e-a63e-26812664782c`) its joints, marks how loose the cloth is, repaints the unpainted torn edges and writes `game/crow/`. The hanging and flaring of the cloth happens in the vertex shader in `crow.js`.
`sounds.py` mixes his sounds from recordings already in `game/snd`. The results stand alone, but to run it again the Wheel's `wa*` and `wb*` sets must still be there.
`python3 tools/tests/crow.py` plays the rules against the running game.

To hand the fight to someone as one file that plays from a double click: `python3 tools/fight/pack.py crow Play-Scythecrow.html`.
