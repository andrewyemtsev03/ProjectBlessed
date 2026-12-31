# Parked: the throw of the Widow's Hook

Until 30 December 2026 the left button, held for .28 s, hurled the hook out over 7.5 m and hauled up to twelve enemies to his feet. The owner wanted it gone. Nothing in `game/` refers to this folder.

| Here | What it is | Where it was |
|---|---|---|
| `js/hook-tow.js` | bodies on the chain | `game/vista/js/unique/` |
| `js/hook*.js`, `js/arsenal.js` | the whole weapon as it was with the throw | `game/vista/js/unique/` |
| `wgsl/hook-pulse.wgsl`, `wgsl/hook-trail.wgsl` | the jerk along the chain, the old trail | `game/vista/gpu/wgsl/` |
| `assets/hook_l.json` | his clip for it | `hook_l` in `game/vista/assets/hero/hook.json` |
| `tests/` | the tests and film tools as they were | `tools/vista/weapons/` and `.../widowhook/` (their imports are those of the old places) |

To see it again, lay `js/` and `wgsl/` over the game with `OVERLAY` (`tools/vista/weapons/overlay.mjs`: a folder built like `game/vista`), with `hook_l` put back into a copy of `hook.json`. The recordings it used (clink, creak, thornheave, thornswing, bone_scatter) all belong to other moves too and stay in the game.
