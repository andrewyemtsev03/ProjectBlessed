# Handover: what a shot leaves on the ground (31 Dec 2026)

**Done.** The Cinder Maw's mark stays 1.3 s, soft (`maw-fx.js` STAYS, `maw-burn.wgsl`). Its late smoke thins out from .35 s on where little light falls (`maw-blast.wgsl`, `dim`): by what the smoke itself gets, .06 and under fully, .11 and over not at all. Read out in every place: ossuary, choir under .08, glassworks under .04, timber .08 to .14, snow .08 to .22, court and fields over .14. Severance has its own shaders (`fate-*.wgsl`) and is untouched.

**Proven on the merged code.** `chaos-same.mjs` against the three maw files of 259461c3: 848 of 852 lines the same; the others are `shader maw-blast`, `shader maw-burn` and `soot` twice (how long it stays). `scattergun.mjs`, `fate-gun/trait.mjs`, `game.mjs`, `giant.mjs` pass. `residue.mjs`, High: Cinder Maw, all seven: choir, ossuary; court plain, sword>gun, dagger>gun. Severance: court, all but gun>dagger and gun>torch. No mark from 2 s on. The 5 to 6 at 1.5 s is no mark: Severance's plain shot, which lays none, reads the same. The final limit of the thinning by eye: ossuary clean, timber and court as before.
Before the merge: Cinder Maw all seven on snow, both fields, timber, glassworks, sundial, court; Severance all seven on snow.

**Not done**, because the card was full (six other browsers, 100 %)
1. `hero/moves/combo-real.mjs`: ran at 2 pictures a second and its page crashed; no verdict. On a quiet card, in parts: `--left longsword`, `dagger`, `torch`, `pistol`, `rest`.
2. The glassworks with the final thinning: page did not load in 60 s, three times.
3. Severance: court gun>dagger, gun>torch; all in choir, ossuary, timber, glassworks, fields, sundial. Medium: both guns, nothing yet.

Never put an outer `timeout` round a browser test that it can reach: cut off, it leaves the studio's one-browser lock behind for the rest of the turn. Delete this file when the three points are done.
