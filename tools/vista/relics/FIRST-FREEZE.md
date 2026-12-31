# The stutter at the first freeze (solved, 31 December 2026)

It was one picture of 105 to 180 ms, about 0.3 s after the first use of The Still Heart, and a second one of about 95 ms three seconds later, when the relic is full again.

- **It is not the frost.** Nothing of its own is built in that moment: no shader pipeline, no texture. `gpu/frost-bind.js` (`warm`) draws each of its passes once, unseen, at the first picture.
- **It is the HUD.** The browser's own page painter makes its pipelines for the relic orb the first time the orb is not full (the line `.tide`, the filters on the picture).
- **Why painting it ahead did not always help:** `warm()` in `js/fight-orb.js` lays unseen copies of the orbs out while the page loads and took them away after a fixed time. If the HUD is hidden in that time (`body.bare`, as in every test through `gpu/lib.mjs`) or the page lies in the background, they were never painted. Now they stay until they have really been shown for .9 s.

`first-cast.mjs` plays the first cast in real time and lists every picture over 25 ms and what was made in it. HUD hidden while loading (`--hud 0`): before 124 and 94 ms (107 and 109 in another run), now none. HUD shown as for a player: none on High (twice) and Medium, card 0 to 8 %, processor 8 to 33 %. On a computer busy with other programs single pictures of 25 to 40 ms still come at 1 to 3 s, once 67 ms at 0.54 s: they wait for the screen or the processor, no pipeline is made in them.

# What the frost costs

`frost-passes.mjs` holds the fight at a moment and draws it with the frost and without it in turns, so only the frost differs. High, 2560x1440, ms for the whole picture, card 0 to 15 % before:

| | before | now | Medium now |
|---|---|---|---|
| breath, .30 s after it left | 1.11 | 0.77 | 0.73 |
| six frozen | 0.61 | 0.45 | 0.38 |
| two burst, four still frozen | 0.51 | 0.51 | 0.43 |

Since the shatter was made anew (crack, heavier pieces, 32 puffs; 2304x1296 inside, card 0 % before), `--many 6 --at six`, six struck at once, .10 / .25 / .60 s after the blow: High .69 / .56 / .55 ms (the old shatter .49 / .51 / .50), Medium .58 / .54 / .55. No picture over 25 ms at the first shatter: the crack and the pieces are drawn once, unseen, with the rest.

The jet went from .50 to .37 (light asked at every other step, away from the eye), the marks on the ground from .17 to .07 (they were drawn over the whole screen, now only over the piece where they lie), the cold air laid over the picture is cut to its piece too. The pass `shadows` jumps by .25 from run to run and is not the frost's; in the last line it hides the gain (its frost passes alone: .55 before, .45 now).

An older figure said the picture rises 2.4 ms while he breathes. That compared two different moments of a fight; with the moment held, nothing but the frost's own passes and `flames` (where the cold air, the needles and the puffs are drawn) grows.

`frost-stills.mjs` draws the same fight to the bit with today's files and with a commit's and compares the pictures.
