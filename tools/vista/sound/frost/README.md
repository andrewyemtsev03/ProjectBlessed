# The Still Heart (frost_bind): sound

`game/vista/js/frost-sound.js` plays it (the interface stands at its top), `game/vista/snd/frost/` holds it: `rush` 2 (cast), `freeze` 4, `shatter` 4 (one or two killed), `many` 2 (three or more, or a boss), `shard` 4 (the others beside the main break), `thaw` 3. Mono 44.1 kHz wav, on the attack except `rush` (strongest from .04 to .25 s) and `thaw`.

- `python build_frost.py <work folder with dl/> <repo root> [name ...]` makes them; the recordings are listed in `../serpent/sources.json`
- `python check_frost.py game/vista/snd/frost` length, peak, attack, and that nothing holds a note
- `node test-frost.mjs <folder with node_modules/playwright-core> [out]` one and many targets through the fight's real chain, thaw, mute, restart, disposal; writes `out/listen.wav`. Needs no graphics card
