# Handover: what a shot leaves on the ground (31 Dec 2026)

**Done.** The Cinder Maw's mark stays 1.3 s, soft (`maw-fx.js` STAYS, `maw-burn.wgsl`). Its late smoke thins out from .35 s on where little light falls (`maw-blast.wgsl`, `dim`): by what the smoke itself gets, .06 and under fully, .11 and over not at all. Read out in every place: ossuary, choir under .08, glassworks under .04, timber .08 to .14, snow .08 to .22, court and fields over .14. Severance has its own shaders (`fate-*.wgsl`) and is untouched.

**Measured on the merged code** (`residue.mjs`, High): Cinder Maw, plain and six specials: choir, ossuary (with an earlier, wider limit of the thinning; the plain shot again with the final one); court plain, sword>gun, dagger>gun. Severance: court plain, sword>gun, dagger>gun, torch>gun, gun>sword. No mark from 2 s on. The 5 to 6 at 1.5 s is no mark: Severance's plain shot, which lays none, reads the same; it is probably the light of the reload.
Before the merge: Cinder Maw all seven on snow, both fields, timber, glassworks, sundial, court; Severance all seven on snow.

**Not done**
1. Final limit of the thinning by eye: glassworks (must thin), timber and court (must be as before).
2. Severance: court gun>dagger, gun>torch; all in choir, ossuary, timber, glassworks, fields, sundial. Medium: both guns, nothing yet.
3. `fate-gun/chaos-same.mjs` against 259461c3 (only the lines `shader maw-blast`, `shader maw-burn` and the soot may differ), `scattergun.mjs`, `fate-gun/trait.mjs`, `game.mjs`, `giant.mjs`, `hero/moves/combo-real.mjs`.

Never put an outer `timeout` near the tool's own 88 s: cut off, it leaves the studio's one-browser lock behind for the rest of the turn. Delete this file when the three points are done.
