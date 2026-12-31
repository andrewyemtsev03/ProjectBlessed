# The Stomp and the Hanged Man's Hand: what was below today's standard

Played with real keys (`old-relics.mjs`, demo bag, Q) from the game camera, Medium, in all eight places. Worst first. Rules, damage, reach and cooldowns are as they were.

## The Stomp

| | Found | Now |
|---|---|---|
| 1 | Only the burning field had it. In every other place the relic was taken out of the bag | Works in all eight places, each with its own ground, soil and dust. In the bell loft the boards hold (there is only air under them): wood dust and splinters, no hole |
| 2 | The first Stomp of a fight stood still for 293 to 490 ms (shrine) | 20 ms. The cause was not the relic: `world.shaders()` built every material without a depth buffer, so all of that work was thrown away and done again at first sight. One line in `gpu/world.js` |
| 3 | Hardly any dust | Thick, lit by the lamps or the sun, gone with the hole |
| 4 | The curtain of soil looked like dark bushes | Grainy, uneven, leaning different ways |
| 5 | Clods pure black | Colour of the place's earth. By day the torn sides also get what sky and walls throw back: in the court's shade they stood as black as holes |
| 6 | In the choir one saw next to nothing of it on the black floor | Pale lime dust that takes the candles' light, a lighter curtain, the broken ring reads |

## The Hanged Man's Hand

| | Found | Now |
|---|---|---|
| 1 | One arm for a boss, twelve for the serpent | Three close on a boss from different sides. The two that help are for the eye: they strike nobody, hold nobody, and go no later than the first |
| 2 | Against four wheels, or more than three dead, some were struck by a hand nobody saw: only three arms were loaded | Four for the wheels, twelve for the dead |
| 3 | Nothing marked the moment the fingers close | The ground jolts, water bursts out between the fingers, rings run out |
| 4 | Black water made dark rooms a void | It mirrors the lamps there. The field is as it was, daylight nearly so |
| 5 | Earth flew as evenly spread black dots | It goes up in gouts, a few lumps and much that is fine, in the colour of the place |
| 6 | The kneel was light | More jolt, a short push of the camera, more water at the hand |
| 7 | First call 43 to 53 ms | 25 ms: the lie of the ground is asked while he kneels, the water runs once behind the loading picture |

## Left

- Ossuary: the first blow that lands there, from anything, costs one picture of some 45 ms: a material of that enemy that is hidden while loading.
- The small waves of the black water came again every half metre, like tiles, seen from above. Turned and bent outside the field; in the court a trace of it is left where the water lies calm.
- `gpu/bone-wear.js` `ahead()` calls `compileAsync` without `r.depth` as well and probably wastes it for the same reason as Stomp 2. Not measured. (`js/chain-fx.js`: mended by Sten. `js/unique/harvester-spirit.js`: mended here.)
