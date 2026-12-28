# The serpent's sounds: how to use them

For Greta (`js/fight-serpent.js`) and Kael (`js/serpent-air.js`). It already runs on `serpent.html`.

## One call

```js
import {hear} from './serpent-sound.js';
this.voice=hear(this.s,F.ear,{out:()=>F.snd.out});   // F.ear: what the fight's Sound got in its constructor (V.ear). Once, when she stands in the world
```

It listens to her events and looks at her after each `serpent.update()`. There is nothing to call per frame. When the game stops, its loops fall silent within half a second. `this.voice.dispose()` when the fight is left.

`out` sends her through the fight's own limiter, so that weapon, hero and serpent share one instead of adding up beyond full scale. She waits until `snd.out` is there. Without `out` (as on the test page) she has a limiter of her own.

## What to take out of `fight-serpent.js`

All `c('...')` and `this.snd.cue('...')` lines in `heard()`, `steams()` and the list in `class Sound`: they are the borrowed recordings, and she would be heard twice. Keep camera, dust and caption.

## What only the fight knows

| when | say |
|---|---|
| a weapon lands on her | `s.tell('struck',null,{x,y,z,k,power,open})`. The same call chips scales off her in Kael's air. `k` is her place 0..1 (`near().k`; ice below .5), `power` 0..1.5. `open: true` for the head that lies there (without it: worked out from `head.open` and the distance). Heard: `wound_ice/fire` when open, `hide_ice/fire` when it glances off |
| both breaths meet, or frost runs into her fire | `this.voice.steam({x,z,strength})`, 0..1. Not needed once `serpent.air` is there: its `steam_bursts` is heard by itself, and two within .35 s count as one |
| he falls, she is laid down again | nothing: `s.reset()` is noticed, everything of hers stops |

## How a player tells the heads apart

| | ice head | fire head |
|---|---|---|
| bite, .66 s before | cracks that run together | coal turned over once, hard |
| neck falls, 1.08 s before | the same, with one great crack in the middle | the same, with one great grind in the middle |
| breath, .95 s before | thin freezing air sucked past teeth | a furnace door opens and draws |
| sweep .85 s, loop .55 s before | cracks over sliding earth | coal over sliding earth |

A warning starts with the `*_winds` event and is as long as the wind-up. If you change a wind-up in `MOVES` or `BODY`, tell Marek, or let the sound end early or late. A warning is cut off when that head is hurt or stunned. While one plays, her sliding, rattling and panting step back by 10 dB. They hardly lose treble with distance, because the treble is what says which head it is.

## Events

All 48 names in `serpent.js` are covered: 42 have a sound, and `twin_winds`, `scream_ends`, `rattle`, `head_falls`, `slam_hits`, `falls_still` are carried by a neighbour (`run-serpent.mjs` lists why). Loops follow her state, not her events: sliding `s.speed`, rattle `head.rattle`, breath `head.breath.on`.

Missing in `serpent.js`: **`gives_up`**. `move({mode:'home'})` says nothing, so the module watches `s.state` go from `fight` to `home`. Should the event come one day, it is already in the table; then take the line in `tick()` out.

`voice.n` counts how often each sound was started (loops with `~`), `voice.on` lists the loops running now.
