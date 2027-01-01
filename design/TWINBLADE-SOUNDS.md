# The twin blades: their own sounds

From the sound engineer (agent 173, 2027-01-02) to whoever owns `js/unique/twinblade.js`. Nothing in the game has changed: the spin, the haul and the lance still play Thorn-iron's sounds. First the listener chooses among uncut recordings (twelve folders `twin-*`, listed in [SOUND-SOURCES.md](SOUND-SOURCES.md)), then the takes are cut and held, then she hears them, then they are switched on.

## The beat (2 January 2027): two turns a second

The spin was reworked to `turns: 2.0`: a blade comes by before him every 250 ms, and `round()` already has that moment (THE BEAT). That makes the sound simpler. No loop plays: every pass is one take of its own, 0.05 to 0.15 s at its loudest, with a gap before the next. `twin-wheel` and `twin-air` are no longer needed at this speed and need not be judged; what is written below about loops holds only if the spin gets faster again.

To choose now: `twin-pass` (order as it was: the swung metal tubes, then the heavy stick, then the staff), `twin-start`, `twin-runout`, and two new folders:

- `twin-flesh`: steel drawn through a body on a pass. 0.10 to 0.18 s, or two bodies become a splashing.
- `twin-fire`: Ruinwheel's fire, a dry roar. Two parts of one torch: a long bed under the spin, and single flares of 0.3 s on the passes, which overlap as fire does.

What is asked of `js/unique/twinblade.js` (Agent 154), by the line as it stands on main (6ec895d5). Five changes, all on moments that exist; none changes when anything happens:

| where | today | then |
|---|---|---|
| `begins`, where `this.spin={..part:'wind'..}` is made | silent | add `this.says('twin-start',{g:1})` |
| `round`, THE BEAT | `this.says('thornswing',{g:..,r:(i?.84:.94)*(.72+.28*quick),w:.04,pick:..})` | `this.says('twin-pass',{g:.62+.38*quick,r:.92+.08*quick,w:.03})`. No `pick`: a take never comes twice running by itself. The two blades need no pitch of their own, eight takes are different enough |
| `round`, behind `if(S.hits===1)` | Thorn-iron's blow through `A.land` | `this.says('twin-flesh',..)` on the first hit of a pass only, and `b.quiet`, or whatever he prefers, so that the blow's own sound keeps still for a hit of the spin. Wood, glass, horn and bell keep what they have |
| `turns`, where `S.part='out'` is set | silent | add `this.says('twin-runout',{g:1})` |
| nowhere | | the fire bed reads `A.twin.spin` (null when he does not turn) and `A.twin.spin.w` by itself; please keep both names |

The blades differ by element: `twin-fire` only where `TWINS[this.A.hands.two].element==='Chaos'`; my file asks that, he need not.

## The names to come

Files in `game/vista/snd/fight/twin/`, mono WAV, same names with a number. The counts are what is aimed at.

| name | takes | when | plays today |
|---|---|---|---|
| `twin-start` | 2 | right button down, the moment the wind-up begins (.34 s) | nothing |
| `twin-pass` | 8 | a blade goes by: in `round`, where `S.whirr` comes past PI | `thornswing` |
| `twin-wheel` | 3 loops | for as long as he turns: several passes a second in one recording. Loudness and speed follow `S.w` | nothing |
| `twin-air` | 1 loop | the same time, quiet, under it | nothing |
| `twin-runout` | 2 | he lets go: where `S.part` becomes `'out'` (.95 s) | nothing |
| `twin-stone-in` | 3 | Ruinwheel, the crescent goes into the stone (`s.cut`) | `thornbury` |
| `twin-stone-torn` | 3 | Ruinwheel, it is ripped back (`FEEL.rips`) | `thornfree` and a slow `thornswing` |
| `twin-drag-stone`, `twin-drag-sand` | 3 each | Ruinwheel, at the same moment, only if somebody is hauled; by the ground he stands on | nothing |
| `twin-thrust` | 4 | Vesper Halo, the point goes out: `twin_thrust`, `twin_back`, `twin_lance` | the swing of Thorn-iron |
| `twin-body` | 3 | Vesper Halo, the point meets flesh | `thorn-flesh` |

## How they will be switched in

With the cut takes comes a file of their own, `js/unique/twinblade-snd.js`, as Mjolnir has (`mjolnir-snd.js`). It loads the takes, never plays the same one twice running, and starts, follows and ends the two loops. In `twinblade.js` only the names in the `this.says(..)` calls change, and the new moments above get a call each. The whole set is called `twin-blades` in `HELD` (`js/unheard.js`): as long as that name stands there, the file answers with today's Thorn-iron sounds, so the calls can go in before the listener has passed anything. `&unheard=1` plays the new ones.

## What the spin needs from the sound, and the sound from the spin

- At N turns a second 2N blades pass. Up to about 4 passes a second each can be a take of its own. Above that single takes of 0.3 s run into one another and sound like a motor: then the `twin-wheel` loops carry it, recorded from things that really go round that fast, and `twin-pass` is only laid over every second to fourth pass, never at an even distance.
- Three loops of different length run one after the other, blended, so that "for ever" has no seam and no period one could learn.
- Pitch stays within 10 per cent of the recording; the speed of the spin is told by which loop plays and how loud, not by turning it up like an engine.
- The loops must end with the spin whatever ends it: let go, struck down, dead, travelling, paused. The file does it if it can read `A.twin.spin` (null when he does not turn) and `A.twin.spin.w`; please keep these two.
- The final number of turns a second, when it is settled, decides which passages are cut.
- Blows that land stay as they are, each on its frame.
