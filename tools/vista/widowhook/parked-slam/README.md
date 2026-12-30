# Parked: the overhead slam of the Widow's Hook

Until 31 December 2026 the right button heaved the hook over his head and brought it down before him. The owner wanted a hook dash in its place. Nothing in `game/` refers to this folder.

| Here | What it is | Where it was |
|---|---|---|
| `js/` | the weapon as it was with the slam (`fall`, `falling`, `crushes`; `FALL`, `falls`, `crushed`, `fallAt`; `fx.rift`) | `game/vista/js/unique/` |
| `assets/hook_r.json` | his clip for it | `hook_r` in `game/vista/assets/hero/hook.json` |
| `tests/` | the tests and film tools as they were | `tools/vista/weapons/` and `.../widowhook/` (their imports are those of the old places) |

To see it again, lay `js/` over the game with `OVERLAY` (`tools/vista/weapons/overlay.mjs`), with `hook_r` put back into a copy of `hook.json`. Older still, the throw and the haul: `../parked-haul`.
