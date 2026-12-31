# Rolling out of every attack (31 December 2026, Karel): done

He used to face the way of the roll in one single picture, his arms still out from the blow. Now his body turns there in about a tenth of a second and his arms are drawn in. Only what one sees changed: when a roll is allowed, its way, speed, distance, safety and pause are the same picture by picture in all 1828 rolls compared.

"Jump": how much the speed of a joint changes from one picture to the next, m/s, in the first .30 s of the roll. Worst of all rolls, and how many are over 30. A roll without any blow is about 20 by itself. Ranked by what it was:

| weapon | rolls | before | after | over 30 | chest, degrees in a picture |
|---|---|---|---|---|---|
| Mjolnir (three blows, charging, thrown, hammer away, called back) | 140 | 249 | 47 (a plain roll with it) | 102 > 5 | 180 > 88 |
| two weapons, both buttons | 168 | 216 | 31 | 130 > 5 | 180 > 92 |
| two-press specials | 384 | 176 | 34 | 296 > 7 | 180 > 98 |
| dagger | 192 | 144 | 28 | 145 > 0 | 177 > 81 |
| pistol | 96 | 131 | 22 | 62 > 0 | 180 > 85 |
| longsword | 192 | 131 | 39 | 151 > 22 | 178 > 96 |
| torch | 192 | 122 | 27 | 145 > 0 | 180 > 67 |
| Fate Gun | 48 | 99 | 22 | 28 > 0 | 180 > 85 |
| Chaos Harvester | 124 | 85 | 34 (92 until his arms were done as well) | 88 > 5 | 157 > 89 |
| Thorn-iron | 200 | 64 | 48 | 35 > 21 | 91 > 91 |
| Widow's Hook | 76 | 64 | 31 | 10 > 2 | 158 > 84 |

## Lines changed
- `js/hero.js`: `play` (a roll out of a blow is `limp`: its arms are blended over .14 s, at least .08 s for the rest, .09 s with the Thorn-iron), `step` (the roll begins from how he stood in the picture before; the arms' blend), `comes` (turns quicker in a roll). Everything only when `act.name==='roll'`.
- `js/unique/hook.js`: its own roll turn is out, the shared one does it. Struck in the middle of the dash he straightens over .16 s (36 > 18 m/s).

## Left
- Harvester: done (Agent 154, `eased` in `unique/harvester.js`): in a roll both arms are reckoned outright, fists and elbows with a weight of their own. Picture: `design/rolls/harvester-before-after.jpg`.
- Thorn-iron `thorn r 3`, early and hit: the test never gets to roll there (16 rolls), old and new alike.
- Widow's Hook hurled right behind him: 28 m/s at the draw. He has .12 s for half a turn; slower turning made his hand worse (36). Would need a longer wind-up, which is a rule.

## Tools
`rolls.mjs` (numbers; `--old`, `--against`), `rollfilm.mjs` (films and sheets), `gait-same.mjs` (standing, walking, running, sprinting, stopping and turning are the same to the last figure as before, four weapons). Picture: `design/rolls/before-after.jpg` (red before, green after).
