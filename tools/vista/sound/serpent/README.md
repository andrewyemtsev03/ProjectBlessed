# The two-headed serpent's sounds

Real recordings (CC0), nothing synthesised. **Measured, not listened to.** Her screams, the deaths of her heads and her last breath (`scream_*`, `die_*`, `last*`) are throats of real animals since 2027-01-01, as many of each as Astra kept (`LIST` in `../real/real.py`, which makes them); what was there before lies under them and in `old/`. `die_fire*`: the throat for a second by itself, then the weight, which is when her body lands in the fight (`falls`, 1.15 s after the blow). The others are made here.

| | |
|---|---|
| `build_serpent.py <work with dl/> <repo> [group ...]` | every recipe; writes `game/vista/snd/fight/serpent/` and its `sounds.json` (40 s for all). The kit comes from `../fight/build_fight.py` |
| `sources.json` | which recordings: archive.org item and file. Save each as `<work>/dl/<key>.wav`, 48 kHz |
| `run-serpent.mjs <folder with playwright-core> moves` | her test page, hidden and muted: every move, which event starts which sound and how often, loops end, steel, steam, a clean console (20 s) |
| `run-serpent.mjs <folder ...> real <out>` | the same in real time, field and serpent recorded side by side (90 s) |
| `mix-serpent.mjs <out>` | a fight to listen to, without a page: `mix-serpent-old.wav` with the voices she had, `mix-serpent-new.wav` with those she has (seconds) |
| `check_serpent.py <work> <repo> <out> [mix]` | measures that recording and every file: `report-serpent.md`, `sources.json`, credits, and in `<out>` two files to listen to with their lists of seconds |

What plays them: `game/vista/js/serpent-sound.js`. How to use it in a fight: `game/vista/snd/fight/serpent/WIRING.md`.

The rule that holds it together: ICE is brittle and bright (cracks, bones, nuts, sherds, hissing air, above 1.5 kHz), FIRE is dry coal and a furnace (boulders, gravel, flame thrower, embers, mostly below 1.2 kHz). Whatever is added should stay on its side.
