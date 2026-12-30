# The Last Door, the fight: where it stands (Agent 146, 30 Dec 2026)

Finished: rules, effects, light, sounds, tests, films. How to run everything: README.md, "His fight". It belongs with Agent 145's body (`js/lastdoor.js`, `gpu/foes/lastdoor.js`, `assets/door/door.glb`); that one's files win whole, and this branch's `js/fight-door.js` does. The list below was run with the body of their copy at 20:26 that day, before main was merged in.

Win table (`test.mjs players`, his grip gives after 17 blows, 20 s apart, 5850 health): fair newcomer 41 of 100 (85-104 s; lost in phase 1/2/3: 3/17/38; grip broken 3.4 times a fight), careful player 82 of 100 (157-233 s, half within 190 s; 1/2/15; 2.7 times).

Pass in the running game: door-win, -hits, -body, -rules, -hero, -bar, -view, -seen, -parry, -glass, -daggers, -torch, -thorn; `sounds.mjs`; `death-sounds.mjs door`; a whole fight on the old page (`fight.html`).

## Fails, and not his
- `door-relic`: the Broken Wheel fails in the same lines (`wheel-relic`). `door-level`: measures 0.000 there too. `door-blows`: the pistol only, as there. `door-arms`: the pistol only.
- `door-row` (the row of enemies has ten names) and `door-words` (contrast of `#relic`).

## Open
- Run again on the merged body, 30 December 21:23-21:41, all passed: door-win (two whole fights), -hits, -body, -rules, -hero, -view, -seen, -parry, -glass, and the new door-each (he kills, he dies, he can be fought anew, in each phase) and door-keys (relics, pistol); death-sounds door. Failing: door-bar at 3.5 m (his bar stands before the point of the arch, see `crown()` in `js/fight-door.js`), and the stale ones: door-relic, -level, -blows, -arms, -row, -words.
- NOT YET RUN: `node tools/vista/door/demo.mjs keys --out <dir>` (110 s) and `.. demo.mjs fight --out <dir>` (up to 285 s): him by the address of the demo, with real keys, every weapon and relic of the full bag, and a whole fight in real time. Run this first; one command each, nothing cut short from outside, or the lock of the browser stays for the turn.
- Next: the films and the `door-move-*.jpg` in the media folder still show the body before its last animation pass. Then sounds.mjs, a death while he lies, the frame rate.
- The frame rate at 1440p High. `DIRECTOR_BENCHMARK=1 DOOR_BODY=.. node tools/vista/gpu/fight-perf.mjs 9 door --size 2560x1440` now plays his last phase; other programs were always drawing. What he throws costs about .7 ms on the card, script 7 ms a picture whether he stands or strikes.
- Nobody has listened to his sounds: they are measured only.

## To know
- The hero stays in the middle of the picture (door-view): no camera of his own in the opening or the death, only shaking.
- `Object.assign(m.f,{..})` in `Mind.reset`: `m.f` lives on from fight to fight, so whatever a death leaves on it has to be taken off there.
- He goes through glass, he does not go round it (`Mind.sees`), and dying he prefers to go down into it where there is room.
