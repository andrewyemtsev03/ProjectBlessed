# One camera for every place (Agent 158, 31 December 2026)

The owner wants the frozen shrine's camera everywhere. It stands in `game/vista/js/camera.js`: `VIEW` (the shrine), `WIDE` (the same, the wheel goes to 30 m), `BIG` (the same from 20 m, for bosses that would not fit). Pitch 50 and lens 36 are the same in all of them. A place gives only its yaw and where he begins (`js/place-*.js`). The serpent and the Scythecrow share the field: `fight-serpent.js`, `cast`, sets `BIG` for her alone.

| Fight | yaw | before: pitch, distance, lens | hero at 1440p | after | hero | wheel before | after |
|---|---|---|---|---|---|---|---|
| Frozen Dead, Broken Wheel, Bellwraith (shrine) | 6 | 50, 17.3, 36 | 164 px | unchanged | 164 px | 8-21 | 8-21 |
| Scythecrow | -19 | 21, 14.5, 56 | 173 | 50, 17.3, 36 | 164 | 8-22 | 8-30 |
| Broken Wheels | 0 | 44, 14.5, 46 | 167 | 50, 17.3, 36 | 164 | 8-26 | 8-30 |
| Bellwraith (ringers) | 0 | 41, 19.5, 45 | 133 | 50, 17.3, 36 | 164 | 12-24 | 8-30 |
| Bottled Hand | 0 | 38, 20, 45 | 136 | 50, 17.3, 36 | 164 | 11-26 | 8-30 |
| Two-Headed Serpent | -19 | 21, 14.5, 56 | 173 | 50, 20, 36 | 142 | 8-22 | 8-30 |
| Last Door | 0 | 44, 22, 46 | 110 | 50, 20, 36 | 142 | 12-27 | 8-30 |
| Beast | 0 | 22, 15, 56 | 166 | 50, 20, 36 | 142 | 8-24 | 8-30 |
| Our Lady | 0 | 44, 24, 48 | 96 | 50, 20, 36 | 142 | 14-30 | 8-30 |

Hero standing upright, in the middle of the picture before and after. Measured in the page with `camera.mjs`.

## Why 20 m
Share of a simulated 40 s fight in which some of the boss is outside the picture (`camera-moves.mjs --dists`; one fight each, so rough):

| | 17.3 m | 18 | 19 | 20 | 21 | 22 |
|---|---|---|---|---|---|---|
| Last Door | 17 % | 13 | 9 | 1 | 0 | 0 |
| Beast | 13 | 10 | 7 | 5 | 5 | 4 |
| Lady | 33 | 28 | 10 | 8 | 7 | 6 |
| Serpent, nearer head in the picture | 89 | 91 | 92 | 95 | 95 | 96 |
| Serpent, farther head in the picture | 2 | 4 | 7 | 11 | 16 | 18 |

## The openings
`fight-look.js` reckoned from the middle of a body how high it covers him. From steeply above, that let the Lady's pillars and the Scythecrow open too little; it now reckons from the near edge (`Look.low`), in every place.
