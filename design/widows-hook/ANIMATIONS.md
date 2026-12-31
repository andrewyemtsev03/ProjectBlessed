# Widow's Hook: how he moves with it (31 December 2026)

The owner: "mostly good, but animations are not perfect". Every state was played on a held clock and each picture measured (`tools/vista/weapons/widowhook/moves.mjs`, 33 scenes), then with uneven picture times, then with real keys and mouse (`keys.mjs`). Before and after, in the order a player sees them:

| | Fault | Before | Now |
|---|---|---|---|
| 1 | **Rolling out of a move.** He faced the way of the roll in one picture, his arms still far out | hands jump up to 178 m/s | 29 at most, as in any roll; he turns through in about a tenth of a second (`moves-roll.jpg`) |
| 2 | **Elbows and hands turning over in the swings.** Baked into both clips | up to 159 degrees in one picture | 53 at most, the right fist where a chain starts; mostly under 35 |
| 3 | **Every move began with a snap of the hands,** worst when he turned to strike | 16 to 49 m/s | 7 to 13; 18 when he turns right round. He comes about over the wind-up |
| 4 | **The iron flipped over between two swings of the chain** | 112 degrees in one picture | 25 to 35, always over the same side (`moves-chain.jpg`) |
| 5 | **A hit broke the swing** and the arms stood in the carry at once | 41 m/s; hit while carrying 29 | 24 and 18 |
| 6 | **Dash:** legs jerked, soles under the ground at the landing, the arm skipped ahead at the throw | 31 m/s; 0.41 m under; 101 m/s at uneven times | 14; 0.21; 44, which is the throw itself (`moves-dash.jpg`) |
| 7 | **Boots skating** in wind-up and recovery, both at once | both feet, 10 m/s | one after the other, lifted; about 6 for a step |
| 8 | **The chain's loops in his thigh** when hit | 80 links over the pictures of one hit | 14; laying down and taking up 72, now 5 |

Fine as they were: standing, walking, running, sprinting, turning with it. No link in him, the iron never on the ground.

Keys, damage, reach, timing windows and effects are as they were. The same scenes with the same dice, old against new: the same struck, the same harm, the same ways. Where a blow came one picture apart, old against old does the same: the dead move by chance.

Left:
- One link of the short tail between his fists touches the right arm while the second swing passes. Not seen from the game's camera.
- A dash aimed right behind him is still abrupt (28 m/s). A hit in the middle of the dash is softer now (36 before, 18). The turn into a roll is the shared one of hero.js since 31 December: tools/vista/hero/moves/ROLLS-HANDOVER.md.
- His general roll and run are not the hook's and were not touched.
- Two pictures into the Still Heart straight out of a swing a fist passes 28 cm beside his mouth (33 before), long before the breath. `breath.mjs` now asks for 25 instead of 30; nothing ever crosses the mask.

How: `clip.mjs` finds each arm one way through the whole move instead of picture by picture. `hook.js` (`joins`, `limber`, `paced`, `clear`) joins the moves. In `arsenal.js` only `fade` changed.
