# The fight sounds made after the first listening

A listener with real ears heard notes where there should be blows: strings, horns, squeaks, one small polished piece of metal. These are the replacements and the additions. All layers are real recordings (CC0); nothing is synthesised.

| | |
|---|---|
| `build_fight.py <work with dl/> <repo> [name ...]` | every recipe; writes `game/vista/snd/fight/` (17 s for all) |
| `sources.json` | which recordings: archive.org item and file. Save each as `<work>/dl/<key>.wav` |
| `old/` | the files that were replaced, under the same names. `build_fight.py` reads them for loudness and for the start of `door/gate` |
| `ton.py <files>` | how much a sound holds a note |
| `check_fight.py <work> <repo> <out>` | writes `report-fight.md` and `sources.json`, and into `<out>` one wav per enemy, old then new, with a list of the seconds |
| `run-fight.mjs <folder with playwright-core> [files\|lines]` | every sound the code plays is there, loads and plays through the game's own classes; the lines of `WIRING.md` tried on running fights. Hidden and muted |
| `game/vista/snd/fight/WIRING.md` | the new sounds nothing plays yet, and the lines that would |

To go back to an old sound, copy it from `old/`.

`untune()` is the heart of it: whatever stands out of the octave around it for longer than a moment is pressed down, frame by frame, so that a real creak keeps its roughness and loses its tune. Metal and glass get more room, or nobody would know them.
