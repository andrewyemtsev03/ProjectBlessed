# Our Lady of the Fallen Window, polish of December 2026

Played in `gpu-fight.html?demo=1&enemy=lady` with real keys, the real mouse button and a quarter of a second of reaction (`play.mjs`), longsword and Cinder Maw, all three phases to her death. Then looked at stepped, from the game's camera and from near by (`look.mjs`, `--near 1`), and measured (`look.mjs --feet 1`).

## What was below the Bellwraith and the Last Door, worst first

1. **The lane of her charge is a plank.** A flat brown rectangle with hard corners lies on the water. (`shots/before-warnings.jpg`)
2. **The ring of her turn, her waltz and the breaking of a phase is a hair of a line** on black water. It says how far, hardly; when, not at all: the ring that closes in was a light on the ground, and black water gives none back. (`shots/before-warnings.jpg`)
3. **Blows do not reach her.** Struck by a longsword nothing of her moves faster than 1.5 m/s: hands, head and shoulders stand still. (`shots/before-body.jpg`)
4. **She starts and stops from one picture to the next.** The whole of her goes from 0 to 17 m/s when she charges, and from 17 to 0 when she stops or hits stone (hands 36 m/s); hands 33 m/s at the glance, 25 to 30 at the turn, 47 when she dies.
5. **Her foot slides.** 1.5 m in four seconds of walking, and in everything else it is pulled over the floor with her: 16 m in one turn, 53 m in a waltz, 8 m in a charge.
6. **The wind-up of a charge is not to be seen on her.** She stands as she always stands; only the plank warns.
7. **Reeling after stone, and spent after her gaze, she is a statue**: three seconds without a movement, in the two moments he should want to run in.
8. **Panes point with three white bars each**, like a barcode. (`shots/before-panes.jpg`)
9. **Her gaze warns with a grey sheet** with cut edges, and when it burns the light round her stands in the air as a drum with straight walls. (`shots/before-gaze.jpg`)
10. **Burning tears are flat orange almonds.** (`shots/before-tears.jpg`)
11. **When she dies the window in the floor spreads with a thick golden edge like torn paper.** (`shots/before-death.jpg`)

Nothing to complain of: her body, glass and head, the colours she throws, the crypt, the pillars and their shadows, the pools, the window in the floor once it lies there, her sounds (glass, stone, wet air, heat; no bell among them).

## What was done

Animation and effects only. In the pictures the upper row is the old code and the lower the new, at the same moments. Film, before left and after right: `lady-before-after.mp4` in the studio's media folder.

1. **The lane** is red light of her glass that runs down the water toward him between two broken threads of gold, its end round as she is. When it stops following him (at .62 of the wind-up, as the rule has always had it) it flares. (`shots/after-warnings.jpg`)
2. **The ring** is her own window lying on the water: a lead rim at exactly the reach of the rule, coloured panes inside it that turn back as she winds up, and a crest of light that leaves the rim and is at her feet when she lets go. Turn, waltz and breaking have the same picture. When it is over it breaks up in a third of a second. (`shots/after-warnings.jpg`)
3. **Blows go through her**: she is driven back over her foot, turns with it, clutches the head to her, the skirt swings, the fire inside flares for a moment.
4. **Weight.** What the rules move is a point; she herself starts and stops with a push and an overshoot. (Where she can be hit and where she strikes is still the point.)
5. **One foot that stands.** It stays where it was set down and is lifted for a step; the steps are hers, and each one stirs the water. In a turn and a waltz it stands under her middle and she goes round on it. In a charge it trails behind her.
6. **Before a charge** she draws back over her foot and lowers the head like a ram; in the last tenth of a second she is already falling forward. Before a glance she is wound up as far as the light will begin. With every tear she sobs. (`shots/after-body.jpg`)
7. **After stone** she goes round over her foot like a top about to fall; **after her gaze** her chest heaves, slower and slower. (`shots/after-body.jpg`)
8. **Panes** throw one beam each on the water, in the colour of their own glass. (`shots/after-panes.jpg`)
9. **The gaze** warns with rays and with the net that light makes in shallow water, thickest along the edge; circle and wedge have one outline. Burning, the light round her thins out in the haze and has no walls. (`shots/after-gaze.jpg`)
10. **Tears** are molten: a white heart in the head, a skin that darkens and flows, sparks and a thread of smoke behind. (`shots/after-tears.jpg`)
11. **The window in the floor** wakes as light does, the lead between the panes glowing first. (`shots/after-death.jpg`)
12. The whirl of a waltz comes to rest where she faces; it used to unwind backwards.

## Measured (`look.mjs --feet 1`, 60 pictures a second)

How far a foot that stands on the floor slides, and the most any part of her changes its speed within one picture.

| | slid before | slid after | torn before | torn after |
|---|---|---|---|---|
| walk, 4 s | 1.51 m | 0.02 m | 4.5 m/s | 3.8 m/s |
| turn | 16.3 m | 0 | 38 (foot), 30 (hand) | 11 (the hand, going round) |
| charge | 8.2 m | 0 | 17.8 (all of her) | 5.9 (15.5 the trailing foot) |
| three charges | 12.2 m | 0 | 17.1 (all of her) | 9.0 (15 the trailing foot) |
| crash into stone | 11.7 m | 0.05 m | 36 (hands), 30 (chest) | 16 (chest; it is stone) |
| tears, then a charge | 5.3 m | 0.04 m | 17.9 | 7.9 (15.6 the trailing foot) |
| gaze | 9.7 m | 0.31 m | 11.7 | 3.9 (10.5 the foot, lifted) |
| glance | 6.7 m | 0.15 m | 33 | 3.5 (7.8 the foot, lifted) |
| waltz | 52.9 m | 0.47 m | 12.1 | 6.6 |
| struck four times | 0.26 m | 0 | under 1.5: nothing moves | 14 to 16 (she is struck) |
| dies | 0 | 0 | 47, then 31 | 14.8, then 10.7 |

What it costs (`cost.mjs`, 2560x1440, High, the card at 0 % before each run): in all six scenes every pass of the graphics card takes what it took, but for `glass`, 0.02 to 0.05 ms more of about 0.6. The processor: 5.6 ms a picture in `check.mjs c`, 5.7 before.

## The fight is the same

`same.mjs` fights the same fight with the same dice on the old code and the new, and compares every event with its time, and ten times a second where both stand, which way she faces, where her light starts and the health of both. No difference in any of the six:

| Scene | Events | Places compared |
|---|---|---|
| whole fight, first dice | 339 | 750 |
| whole fight, second dice | 321 | 750 |
| from her second phase | 246 | 527 |
| from her third phase | 121 | 232 |
| he only stands there | 39 | 197 |
| two Cinder Maws, third phase | 76 | 234 |

Real keys on the new code: longsword against her first phase (46 s, 30 blows landed, 3600 to 2324, one pillar broken by her, into the second phase), longsword to her death, Cinder Maw to her death. Nothing said by the browser.

Difficulty, for the owner; nothing was changed. The player here is the simulated one of the tests (`BOTS.pilgrim`, 100 health, no cards), longsword and torch, from the stairs to the end.

| | Fights | Won | A won fight lasts | Health left | A lost one lasts |
|---|---|---|---|---|---|
| old code, sword only | 93 | 34 (37 %) | 85 to 111 s, middle 97 | 18 | 85 s |
| new code, sword only | 42 | 17 (40 %) | 86 to 124 s, middle 94 | 25 | 89 s |
| new code, sword and torch in turn | 48 | 35 (73 %) | 66 to 98 s, middle 87 | 37 | 82 s |

37 and 40 % are the same within chance. She nearly always wins in her third phase (81 of the 84 lost sword fights), with about 650 of her 3600 health left. A fight costs him, on average, about 28 health to flying panes, 24 to her turn, 17 to 22 to her light and 15 to her charge. With two Cinder Maws he won none of 31 (old code), but this player fights at arm's length and does not know how to use a gun: that says nothing about the gun.

## Which files

`js/lady.js` (seenAs, wants, jolted, treads: how she is seen, on top of what the rules ask of her), `js/fight-lady.js` (two effects and one colour handed on), `gpu/lady-fx.js`, `gpu/foes/lady-gl.js` (tears), `gpu/wgsl/lady-marks.wgsl` (everything written on the water), `gpu/wgsl/lady.wgsl` (her light in the air). No shared shader was touched: her ring and lane are drawn in her own pass, and `lady-fx.js` keeps those of `blow.wgsl` off her water.
What is only for the eye draws no number from Math.random (dice() in lady.js), so that `same.mjs` can go on proving that a fight is the same fight.
