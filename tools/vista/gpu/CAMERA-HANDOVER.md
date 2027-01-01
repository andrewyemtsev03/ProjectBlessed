# A view for each place and fight (Bastian, 1 January 2027)

The owner wants different angles again. They stand in `game/vista/js/views.js` (`VIEWS`, by enemy): `rest` until he wakes and after he is dead, `fight` in between. An enemy without an entry keeps the single view described below. `?cam=one` in the address: the old single view everywhere.

| Fight | rest: pitch, distance, lens | fight | besides |
|---|---|---|---|
| Two-Headed Serpent | 21, 14.5, 56 (her old view) | 25, 15, 56 | her own lens still goes back for both heads |
| Last Door | 29, 19, 46 | 36, 20, 42 | turns up to 20 degrees |
| Bottled Hand | 30, 15.5, 46 | 36, 16.5, 43 | turns up to 40 degrees |
| Bellwraith (ringers) | 31, 16, 48 | 37, 17, 45 | turns up to 30 degrees; comes closer toward the south (`near`), so that the end of the floor is not seen |
| Our Lady | 28, 16, 50 | 34, 18.5, 47 | turns up to 34 degrees |
| Broken Wheels (the Court) | 25, 13.5, 52 | 35, 14.8, 46 | turns up to 34 degrees |
| Scythecrow | 21, 13.2, 55 | 31, 13.8, 48 | changes with the first blow: he sleeps on his stake until then |
| The frozen shrine (Frozen Dead, Broken Wheel, Bellwraith) | 38, 15.2, 42 | 45, 16, 39 | `chest`: 30, 8.2, 40, from 34 degrees to one side, as long as he opens the golden chest (`state` open) |
| Sting-Tailed Beast | 22, 15, 56 (the old view) | 25, 16.5, 55 | |

- `turn`: near a side wall the eye goes round him, so the near wall stands before him and hides the outside of the set. `keep`: at the edge of the floor the eye stays behind, so he is not in the middle there.
- Every change runs on a spring (about a second); nothing new begins while a blow lands; the player's wheel is kept.
- `pointed()`: the cursor's place in the world. With the cursor in the sky it means that way, as far as the ground goes.
- The wheat (`field-wheat.js`, `wheat-cull.wgsl`) changes its shapes by size on the screen, not by metres, and thins where one looks flat over it. The serpent still costs about 0.4 ms more than with the old view (High, 1440p, one frozen moment: 6.7 to 7.2); the door and the ringers a little less; the ossuary even when frozen, 0.5 to 0.8 more in seeded fights on a busy card: measure again.

**The Lost Shore** has its own table, `SHORE` in `views.js`. What goes on comes first: a chest he opens, the Tyrant or the Club-tail (by the name in `roam-places.js`), a pack that hunts him; otherwise the spot he is at (`spots`: middle, radius and four numbers), otherwise the open beach. `glade`, `nests`, `headland` and `cave` are a first guess from before they were dressed: look again when they are. Below about 26 degrees the plain grey sky comes into the picture; only the temple goes there, whose gate stands against it. `roam.js` (`seen`: nobody begins a blow from outside the picture) reckons with the view as it is at that moment. Its own `view()` now only works with `?cam=one` and on the trial grounds.

Never run: frame rate on Medium, `great-view.mjs`, `seen.mjs`, `door/warns.mjs` for the later values. Old values of each place: the table below.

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
