# The sting-tailed beast's sounds (id `scorpion`)

Recordings only (CC0), nothing synthesised. **Measured, not listened to.** The voice is dogs, lions, a porcupine and a horse, slowed and dried out; the tail is bones, nuts and sherds; the ground is stone and sand.

| | |
|---|---|
| `listen.html` | every sound on a button. Serve the repository root, open `/tools/vista/sound/scorpion/listen.html` |
| `build_scorpion.py <work with dl/> <repo> [group ...]` | every recipe; writes `game/vista/snd/scorpion/` and its `sounds.json` (80 s for all, one group a few seconds). Kit: `../serpent/build_serpent.py` |
| `sources.json` | which recordings: archive.org item and file. Save each as `<work>/dl/<key>.wav`, 48 kHz |
| `check_scorpion.py <work> <repo> [out] [manifest folders]` | `report-scorpion.md`, one file to listen to, `sources.json` and the credits |
| `run-scorpion.mjs <folder with playwright-core> <out> [scorpion-rules.js]` | the real rules fight a stand-in, no picture: files, states, warnings cut by a stun, silence after `drop()`; writes `fight.wav` (15 s) |

Played by `game/vista/js/scorpion-sound.js`, whose first lines say how. A warning's length follows `SCORPION`'s wind-ups by itself (0.7 to 1.6 times its own speed); beyond that, make it anew.
