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

# Second round: the water, the arms that hide him, two trails

| | Found (playtester) | Now |
|---|---|---|
| 1 | The Hand's water was a black well: the shrine's bridge went dark, the Court got a hard-edged blue sheet with blocky "foam" (the sun on waves too fine for it) | A thin film (`relic-at.wgsl`, `relic-flood.wgsl`: `thin`): one sees what it lies on, darker; where little light falls it takes less. It runs out to nothing at its edge and falls apart into puddles as it drains. Foam is drawn as lace (`lace`), lit by the place (`falls`). The wet ground is dry in 1.2 s instead of 2.6 |
| 2 | Arms stood before him and before those they held | Where an arm is SEEN to come out moves aside if it would hide him or his foe (`js/relic-hand.js` `settle`; whom it holds, when and for how much is as before). Forearm and upper arm thin out over an enemy (`gpu/relic-hand.js` `over`); the hand on him stays whole. Not for the serpent, who is larger than any arm |
| 3 | The Thorn-iron's swing left a flat orange band | `edge.wgsl` `iron`: threads of hot light, soft at both sides, yellow only right behind the iron, torn as they cool. Embers fly off (`js/thorn-cleave.js` `embers`). The charge is untouched |
| 4 | The Ember step left hundreds of gold dots for some 3 s; the short lick of flame that came after them was too weak | Rebuilt whole, see "The Ember step" below |

The burning field keeps the old, deep water exactly (`A.d.w`): it is the only ploughed ground. Before, the Court and the sundial were taken for ploughed ground too.

### The Ember step
`gpu/ember-step.js` listens to the fight and changes no rule. What is seen lasts a moment (owner: nothing lingers): fed for `BURN` .55 s after he is there, everything out `OUT` .80 s later, about 1.5 s in all; also the flames on whoever it caught (`wanes`, read by `pair-fx.js`; a torch's burn is untouched). The rules' fire goes on for 2.8 s unseen: whoever walks in late only flares up.

| File in `wgsl/` | What |
|---|---|
| `ember-at` | the box of cells along the way and how the fire is dealt out along it; flame, ground and light all read it |
| `ember-move` | one step of the gas: himself tearing through, the bursts where he goes and comes out, the burning ground, steam, whoever stands in it. Pressure comes from `pair-*` |
| `ember-fire` | what is seen of it, on half the pixels each way. Thinner before the hero. By day (`k.w`) every tongue has a dark rim of soot, or it is lost on bright sand |
| `ember-body` | his own body, copied off the card, left behind three times: coal, and fire in the same colours as the gas. Never one flat colour |
| `ember-ground` | `soot`: snow to slush, sand black, stone sooted; the fire's light; in water the reflection, looked up in the same gas |
| `ember-bits` | a few embers |

What lies on the ground in each place stands in `LIES` (snow, sand, water, how much of it boils); a new place needs a line there, or it is plain stone. `ember-film.mjs` films it, one scene to a browser.

`trails.mjs thorn|ember <enemy>` takes the stills; `old-relics.mjs` can now leave him where he stands (`--far 0`) or put him somewhere (`--stand x,z`; `1.5,3` is the shrine's bridge).

## The torch's fire by day

`game/vista/gpu/wgsl/torch-fire.wgsl` holds what every fire of the torch shares: `day()`, the ramp `torchlight()`, the soot rim `husk()` with `HUSK`, and `DAYSMOKE`. Used by the Ember step (`ember-fire`), the six specials (`chain-gas-fire`), the thrown fire (`pair-fire`; the Cinder Maw's gas is left out of it by `maw()`) and whoever burns (`pair-burn`). A new torch fire starts there.

By day a high gain on the noise makes cream-coloured lumps: keep it low, hold the dense heart back, let the rim be dark. `tools/vista/fight/torch-look.mjs` plays every torch move with the clock held (stills, `--film`, `--cost`).

On the Lost Shore (the brightest place):

- `flame.wgsl`: by day the flame in his hand is a tall tongue also when he stands (`STANDS`, `sunlit()`), with sooty tips and heat shimmer (`Torch.swims` in `gpu/fire.js`). By night nothing changed.
- `js/fire-wet.js`: `wet()`, `level()`, `sprays()`, `hiss()`. Fire that meets water goes through these: steam (`grain.wgsl`, puff kind .15), drops, no soot and no coals below the water line. A place without `depth` is never wet.
- Whoever burns: `pair-fx.js` looks only at the skin of the one who burns (`b.root`). Before, among many beasts, it found nothing and put the flames in the air beside him. No single flame on a great beast is taller than about 0.95 m (1.35 m for a moment when a bite flares it); larger, it reads as a leaf.
- The tan disc over gun-then-torch on the Court was the hero's own footfall: `Air.kick` (`court-air.js`) laid all its dust on one point at lunge speed. A dying Court wheel still throws its own large dust (`fight-pack.js`, `weather.burst`).
- `tools/vista/fight/shore-fire.mjs` plays any torch move at any spot of any place, stills or `--film`.
