# The twin blades: their own sounds

From the sound engineer (agent 173, 2027-01-02) to Agent 154, who owns `js/unique/twinblade.js`. The listener has passed them (2027-01-02), **all but the passes of the long turn**, which are held (third trial: `lead` and `turn`, [SOUND-REVIEW.md](SOUND-REVIEW.md)) (`twin-spin` in `js/unheard.js`; `&unheard=1` plays them). Files: `snd/fight/twin/`, cut by `tools/vista/sound/green/twins.py` from her picks (the table in [SOUND-REVIEW.md](SOUND-REVIEW.md)).

## The line that switches them on

It stands in `js/unique/twinblade.js`, `equip()`, behind `K=new Twin(A,fx)`, since 2027-01-02:

    (await import('./twinblade-snd.js')).ears(K);

Without that line Thorn-iron's sounds play on. With it, everything is theirs but the blades that go by in the long turn. Nothing else is asked for: `js/unique/twinblade-snd.js` listens to what `Twin` says already. It leans on these names, so please keep them, or tell me: `says`, `begins`, `step`, `foes`, `spin` with `part`, `hand` and `stop.t`, `stop.T`, `held`, `w` of the spin, `NUMBERS.spin.turns`, and the clips `twin_low`, `twin_cleave`, `twin_thrust`, `twin_back`, `twin_lance`. `FEEL.rips` (.83 s) is a number in my file: if it changes, mine must.

## What is heard when

| files | takes | when |
|---|---|---|
| `start` | 2 | right button down: he heaves it round; the first pass comes behind it |
| `pass` | 8 | a blade goes by: in the spin one each time, and the cuts of the left button. Every take once before one comes back, never in the same order; the second blade a little lower; slow is lower and quieter. Nothing runs on between two passes. In the long turn (held, second trial) it begins a little before the blade is there, from the turn before, and is 3 dB softer once he is up to speed |
| `cloth` (held with the turn) | 6 | not used: the listener wants the long turn without it. `CLOTH=true` at the top of the file brings it back |
| `fire` | 5 | Ruinwheel only: with one pass in three to five, and when the crescent goes in |
| `flesh` | 8 | a blade goes by through somebody, in the spin |
| `last` | 3 | let go: the last three passes, farther and farther apart |
| `boot` | 2 | one boot catches him, when the turn is all but over |
| `in`, `grind`, `torn` | 3, 2, 3 | Ruinwheel: into the ground, it grinds under it, and breaks out .83 s into the haul |
| `drag`, `soil` | 4, 4 | the same moment, only if it has hold of somebody: over stone, or over earth and sand |
| `thrust`, `body` | 3, 4 | Vesper Halo: the point goes out, and into a body |
