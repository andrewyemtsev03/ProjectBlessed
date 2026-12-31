# The Bellwraith, polish of December 2026

Played twice in `gpu-fight.html?demo=1&enemy=bellwraith` with real keys, the real mouse button and a quarter of a second of reaction (`play.mjs`): longsword (won in 9 s, 80 health left, 4 tolls), Cinder Maw (won in 7 s, 60 left, 3 tolls). Then looked at from near by, stepped (`look.mjs --near 1`), and measured (`look.mjs --feet 1`).

## What was below the Last Door and the Beast, worst first

1. **The warning is a drawn circle.** A yellow outline as thick as a hand, even all round, there at once and nearly the same from the first moment to the last. It says how far, never when. (`shots/before-ring.jpg`, first two)
2. **The toll is a saw-toothed disc.** The front has needles like eyelashes, straight and evenly spaced, over a flat grey film, and clouds of snow come off a dry oak floor. (`shots/before-ring.jpg`, last two)
3. **A lump of yellow fog hides him while he reels.** The light under his rim is a ball of lit fog two metres wide, cut off flat on one side, for the whole time he is open to blows. In the game's camera neither he nor the hero is to be seen in it. (`shots/before-glare.jpg`)
4. **He does not wake.** The clips `sleep` and `wake` are his idle under other names: for 0.95 s nothing moves, then he walks. (`shots/before-near.jpg`, first three)
5. **His trunk jumps 20 cm sideways every two seconds of walking**, at the seam of the walk (torn by 8.9 m/s within one picture).
6. **He slides.** The walk plays at one pace whatever his speed; blows push him over the boards on stiff legs; he turns on the spot without lifting a foot.
7. **He dies late and badly.** After the last blow he stands, 11 cm above the boards, for 1.3 s as if nothing had happened (his sway from the blow is even cut to nothing in one picture), and his body burns away as bright yellow confetti. (`shots/before-death.jpg`)
8. **Blows do not reach his body.** The bell swings, he stands. When he does stagger, or is thrown, his hands fly there in 0.05 s (30 m/s).
9. **He hangs in his reeling like a coat on a hook**: bent double and perfectly still for its last second. (`shots/before-near.jpg`, last two)

Nothing to complain of: his body and bell, the walk itself, the raised mallet, the fallen bell and that one can strike it, the bar (the one all bosses have), the sounds (bell and metal only).

## What was done

Animation and effects only. Rules, health, damage and the length of every warning are as they were (see the replay below). In the pictures the upper row is the old code, the lower the new, at the same moments; `shots/after-play.jpg` is the real-key playthrough. Film, before left and after right: `bellwraith-before-after.mp4` in the studio's media folder.

1. **The warning.** A thin line of light lies in the grain of the floor and kindles as the blow comes nearer: how far. A soft ring closes from it onto him and is at his feet when the mallet strikes: when. On black rock it is dimmer than on lit snow, so that it never looks like paint. (`shots/after-fury.jpg`)
2. **The toll.** One sharp front, uneven like ringing metal, with a few finer rings running after it as light on the boards. Indoors he throws up little dust and keeps it low; in snow as before. (`shots/after-fury.jpg`)
3. **The light under his rim** falls out of the bell as a soft cone and gives way while he reels, so he and the hero are to be seen. (`shots/after-reel.jpg`)
4. **He wakes.** Asleep he hangs forward in his ropes; waking he heaves himself up over his own height, shuddering, and the bell swings. Same 0.95 s. (`shots/after-wake.jpg`)
5. **The seam of the walk** is shared out over the steps before and after it.
6. **Feet stand.** A standing foot keeps its place; pushed or turned he takes a real step, and the step is heard. The walk goes at the pace he moves, and begins on the foot that fits.
7. **His death.** He fights for his knees until they go, stands on the floor while he does, and burns from the feet up: charred first, then a thin glowing edge. His shadow goes with him. (`shots/after-death.jpg`)
8. **Blows go through him**: back, shoulders and knees give, each on a spring of its own. Staggering and being thrown no longer begin in one picture.
9. **Reeling** he hunts for his balance and breathes to the end of it.

## Measured (`look.mjs --feet 1`, 60 pictures a second)

| | before | after |
|---|---|---|
| fastest a standing foot slides, walking | 2.8 m/s | 0.7 m/s |
| slid while being hit | 2.16 m | 0.75 m |
| slid during a toll, and leaving the reeling after it | 0.45 m | 0.17 m |
| trunk at the seam of the walk | 8.9 m/s within one picture | gone |
| hand at the start of a stagger | 30 m/s within one picture | 8.2 m/s |
| thrown | 27 m/s within one picture | 13 m/s |
| height above the floor while dying on his feet | 11 cm | 0 to 1 cm |

Later, with the Lady: the foot that still slid as he leaves the reeling now steps, and his fallen bell rings when a Cinder Maw shot meets it (before, only blades and blows rang it).

Left on purpose: the mallet hand at the blow (24 m/s, it is a blow).

## The fight is the same

- Simulated players, 40 fights each (`fight/numbers.mjs bell 40`), before and after: 40 of 40 won at 1x, 1.5x and 2x health, in 9, 13 and 17 s, 80 / 80 / 70 health left before and 80 / 80 / 69 after.
- The same fights with the same dice on the old and the new code (`fight/same.mjs`): every event at the same time and every place the same as long as he lives, in all scenes. After his death his bell falls from a body that stands lower, so it rolls elsewhere and pushes the hero a little differently.
- Played with real keys (`play.mjs`): longsword won with 80 health left after 4 tolls, Cinder Maw won with 75 left after 2.
