# The shore's animals

`body.js` loads any of them: `loadFoe({assets,kind:'runner'})`. One folder each, `<kind>/<kind>.glb`, no clips.

| Kind | Triangles near / far | Size |
|---|---|---|
| `runner`, the Carrion runner | 16,500 / 5,000 | 2.2 m long, .79 m at the hip |
| `tyrant`, the Tyrant (`loadTyrant` in `tyrant/body.js`: spears and chain) | 67,880 / 22,000 | 12 m long, back 4.5 m |

Bones, points, limits and how to use them: `design/shore/MODELS.md`. Made and tested with `tools/vista/shore-foes/`.
