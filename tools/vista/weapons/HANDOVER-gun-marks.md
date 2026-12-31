# Handover: what a shot leaves on the ground (31 Dec 2026, stopped for a restart)

**Done.** The Cinder Maw's mark on the ground stays 1.3 s (`STAYS` in `js/maw-fx.js`, was 11; its glow was 6) and is a soft dark breath with no streaks and no hard edge (`maw-burn.wgsl`). Severance lays no mark of its own. The marks of the specials are Sten's (`chain-scorch.wgsl`), already in main.

**Measured** with `residue.mjs` (High, 1280x720; 0 to 255, under 5 nobody sees it), my two files with Sten's working copy of that time. His `chain-burst.wgsl` and `chain-fx.js` differ a little from what was merged later.
- Cinder Maw, plain and all six specials, at .5, 1, 1.5, 2 and 5 s: snow (dead), court (pack), serpent's field, crow's field, timber (bellwraith), glassworks (door), sundial (scorpion). From 2 s on no mark reaches 5. At 1.5 s four rows of 49 read 5 to 6 on under 1 of 1000 pixels; the cause was not found.
- Severance: all seven on snow; on the court only plain, sword>gun, dagger>gun (that last one reads 6 at 1.5 s, 0 at 2 s).
- Before, at 5 s: court 89 (plain) and 117 (sword>gun), timber 19 and 32, snow 24 and 31.
- The two specials that begin with the gun and end with dagger or torch were first looked at 1.25 to 1.8 s after the mark (printed with `!`): their .5 and 1 s are missing.

**Not done**
1. The smoke of the plain shot looks black in dark places at 1 s. Nothing changed yet. Next step: `maw-blast.wgsl`, the last line of the smoke (`return vec4f(S,al)*hide*end;`): multiply by a `dim` as in `chain-burst.wgsl` (`let dim=1.-.85*smoothstep(.22,.62,u)*smoothstep(.45,.06,shone)`), from about .4 s on, so that the blast itself stays as it is and lit places do not change. The same shader draws Severance: check both.
2. Flooded choir (`lady`) and ossuary (`hand`): no measurement. Severance on the rest of the court and in the other places: none. Medium: none.
3. On the merged code nothing has been run at all: `fate-gun/chaos-same.mjs` (against 259461c3; only burn lines may differ, and after step 1 the late smoke), `scattergun.mjs`, `fate-gun/trait.mjs`, `game.mjs`, `giant.mjs`, `hero/moves/combo-real.mjs`.

Sheets and all numbers: the studio's media folder, `gun-marks-*.jpg`, `gun-marks-numbers.json`. Delete this file when the three points are done.
