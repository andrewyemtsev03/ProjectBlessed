# Parked: three heavy moves

Third beats of the chains until 30 Dec 2026, when the owner decided that there is never a third press. They were finished and tested; commit e3a7fb42 has them running. Nothing here is part of the game. One of them may come back as the special of some pairing.

| Move | What | Needs |
|---|---|---|
| `sword_rend` | runs in low, the point ploughing a burning furrow, and tears it up through them; everybody within 2.75 m ahead | `leap`, `earth`, `falls()`, `fire()` |
| `gun_maw` | the gun over the other forearm, draws breath, a long narrow blast that throws him back | `fan`, `kick`, `shot()` |
| `sword_fall` | a hop, both blades up and down side by side onto one knee, the ground splits | `leap`, `earth`, `splits()` |

`finishers-keys.mjs` has the poses, `finishers-code.txt` the numbers, rules, effects and sounds. The fire and scorch they call are still in `game/vista/js/chain-fx.js`.
