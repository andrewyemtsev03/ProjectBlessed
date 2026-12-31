# The shore's animals

`body.js` loads any of them: `loadFoe({assets,kind:'runner'})`. One folder each, `<kind>/<kind>.glb`, no clips.

| Kind | Triangles near / far | Size |
|---|---|---|
| `runner`, the Carrion runner | 16,692 / 5,000 | 2.86 m long, 1.03 m at the hip (1.3 times the file: `SIZE` in `body.js`) |
| `flyer`, the Cliff flyer | 20,188 / 6,000 | wings 6.35 m across, 3.2 m long, crest 1.8 to 2.0 m on the ground (1.25 times the file) |
| `stalker`, the Surf stalker | 30,192 / 9,000 | 6.39 m long, back 1.5 m, sail 2.2 m walking (1.1 times the file) |
| `tyrant`, the Tyrant | 67,880 / 22,000 | 12 m long, back 4.5 m |
| `clubtail`, the Club-tail | 63,372 / 18,000 | 9.1 m long, back 2.8 m, spikes to 3.28 m, club 1.1 m thick |

Eyes: `b.blink(t)` every picture while it is awake, `b.lid=1` for sleep and death. No clip moves `LeftLid` or `RightLid`. The Tyrant's right eye is blind and never shuts.

Bones, points, limits and how to use them: `design/shore/MODELS.md`. Made and tested with `tools/vista/shore-foes/`.
