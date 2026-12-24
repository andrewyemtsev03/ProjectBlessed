# Our Lady of the Fallen Window

The boss of the Drowned Choir. **Fight her:** serve `game/` and open `http://localhost:8123/?fight=lady`. She stands alone on the window, R starts over. In the normal game she stands at the north rim of the window and looks up once every Bellwraith and hound within 17 m of it is dead, or when you strike her.
Health, damage, reach and all timings are in `LADY` at the top of `game/js/lady.js`.

- **Regard.** She takes the far rim, lifts the head, its eyes open and it burns whatever it sees: 5 health four times a second. Only the shadow of a pillar is safe, and she drifts along the rim, so the shadow moves. Standing right next to her does not help. Then she is spent for 2.7 s and takes a quarter more.
- **Charge.** The marked lane follows you, then locks. If a pillar stands in it, the pillar breaks and she reels for 3.3 s and takes half again. But that is one shadow less. Two charges in a row in the second verse, three in the third.
- **Turn.** Stay close and the skirt opens and goes round once, as far as the ring on the floor.
- **Tears** land where you are going and leave a burning pool.
- **Panes** (from the second verse) fly in a fan, later all round. Pillars stop them.
- **Third verse.** She lets go of the head. It hangs over the window and turns like a lighthouse while the body goes on hunting. Pillars come back when fewer than two are left.

Every verse is a third of her health and no blow skips one. Walk away and she is whole again.

`bake.py` gives the Meshy sculpt (task `01a2a6de-96d2-7461-a1c8-4933b7199a0d`, made from the owner's key art) its joints, cuts the head free, adds the halo, repaints steel and gold and marks the glass. `sounds.py` builds her sounds from the recordings in `src/` (CC0) and `game/snd`.
`python3 tools/tests/lady.py` plays her rules against the running game, `python3 tools/tests/lady.py bots` whole fights with simulated players.
