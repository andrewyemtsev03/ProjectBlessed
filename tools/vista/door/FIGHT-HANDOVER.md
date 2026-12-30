# The Last Door, the fight: where it stands (Agent 146, 30 Dec 2026)

Finished: rules, effects, light, sounds, tests, films. How to run everything: README.md, "His fight". It belongs with Agent 145's body (`js/lastdoor.js`, `gpu/foes/lastdoor.js`, `assets/door/door.glb`); that one's files win whole, and this branch's `js/fight-door.js` does. All of the below was checked with the body of their copy at 20:26 that day (kick shortened, every part casts its own shadow).

Win table (`test.mjs players`): fair newcomer 40 of 100 (85-103 s; lost in phase 1/2/3: 4/26/30), careful player 85 of 100 (156-246 s, half within 192 s; 2/0/13).

Pass in the running game: door-win, -hits, -body, -rules, -hero, -bar, -view, -seen, -parry, -glass, -daggers, -torch, -thorn; `sounds.mjs`; `death-sounds.mjs door`; a whole fight on the old page (`fight.html`).

## Fails, and not his
- `door-relic`: the Broken Wheel fails in the same lines (`wheel-relic`). `door-level`: measures 0.000 there too. `door-blows`: the pistol only, as there. `door-arms`: the pistol only.
- `door-row` (the row of enemies has ten names) and `door-words` (contrast of `#relic`).

## Open
- The frame rate at 1440p High. `DIRECTOR_BENCHMARK=1 DOOR_BODY=.. node tools/vista/gpu/fight-perf.mjs 9 door --size 2560x1440` now plays his last phase; other programs were always drawing. What he throws costs about .7 ms on the card, script 7 ms a picture whether he stands or strikes.
- Nobody has listened to his sounds: they are measured only.

## To know
- The hero stays in the middle of the picture (door-view): no camera of his own in the opening or the death, only shaking.
- `Object.assign(m.f,{..})` in `Mind.reset`: `m.f` lives on from fight to fight, so whatever a death leaves on it has to be taken off there.
- He goes through glass, he does not go round it (`Mind.sees`), and dying he prefers to go down into it where there is room.
