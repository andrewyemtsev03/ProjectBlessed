# The Last Door, the fight: where it stands (Agent 146, 30 Dec 2026)

Finished: rules, effects, light, sounds, tests, films. How to run everything: README.md, "His fight". Merge it together with Agent 145's body (`js/lastdoor.js`, `gpu/foes/lastdoor.js`, `assets/door/door.glb`): without it the new moves borrow old clips. If git asks about `js/fight-door.js`, this branch's file wins whole.

Win table: fair newcomer 41 of 100 (90-111 s; lost in phase 1/2/3: 3/24/33), careful player 82 of 100 (160-228 s, half within 191 s; 1/1/16).

## Still to run in a browser
The studio's one-browser lock was left behind at 19:33 and stopped these; the code for them is written, all as `FIGHT_PAGE=gpu-fight.html DOOR_BODY=.. node tools/vista/fight/test.mjs <name>`:
- `door-daggers`, `door-torch`, `door-thorn`: with the new bot (tried without a browser: it wins 13 of 24 with daggers, 18 of 24 with the sword).
- `door-parry`, `door-glass`: tests brought to the new moves, not run since.
- `door-relic` (the Hanged Man's Hand part), `door-blows` and `door-arms` (the pistol only), `door-level` (measured nothing, 0.000): failed. Run `wheel-relic wheel-blows wheel-arms wheel-level` beside them: only if the Wheel passes is it the Door's fault.
- `sounds.mjs` in full, `fight.html?enemy=door` (the old renderer), and the frame rate at 1440p High with DIRECTOR_BENCHMARK=1. All unmeasured.

Not his: `door-row` fails because the row of enemies now has ten names.
