# The fight in the Vista

`cd game && npx --yes http-server . -p 8123 -c-1`, then http://127.0.0.1:8123/vista/fight.html
WASD move, left click strike (hold to go on), space roll, R rise or fight again, P pause. `?standins` plays it without hero.js and bellwraith.js, `?place=` picks the older place.

| File in `game/vista/` | |
|---|---|
| `fight.html` | the page. Its import map hands main.js the fight's place and hero; no other file is changed |
| `js/fight.js` | rules, state, the Bellwraith's mind. All numbers are in `RULE` |
| `js/fight-fx.js` | ring, snow, sparks, blade, light, chains, flames, camera, falling bell |
| `js/fight-cast.js` | place, hero, enemy; the stand-ins; dresses the bare terrain with chains and lanterns |
| `js/fight-hud.js`, `js/fight-snd.js`, `snd/fight/`, `fonts/` | bars and words, sounds |

Tools here, all headless and muted, all from this folder (`npm i` in `tools/vista` once):
`node test.mjs [names]` bots play and the rules are checked. `node film.mjs [names]` films and sheets of stills. `node perf.mjs` cost per pass. `node look.mjs --name x --run "js"` one picture. `FIGHT_OUT` is where pictures go, `FIGHT_OVER=<another copy>/game` plays this copy's fight in that copy's place, with its hero and Bellwraith (without them two stand-ins fight). Only one test browser runs at a time on the machine: a second run waits for the first (`browser.lock`). The films in `shots/` are older than the last light and torch changes; `shots/merged-tonight.jpg` shows the present state with everything merged.
