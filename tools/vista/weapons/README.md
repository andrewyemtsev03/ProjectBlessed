# Weapons in two hands

`cd game && npx --yes http-server . -p 8123 -c-1`, then http://127.0.0.1:8123/vista/gpu-weapons.html (needs WebGPU). `?enemy=wheel` or `crow`, `?dark=`, `?tier=` as in `gpu-fight.html`.

Left click: the left hand's next strike. Right click: the right hand's. Q takes up with the left hand, E with the right, every weapon with either; if the hand is full, the two change places when the key is let go. Held down, Q or E lays down what that hand holds. The Thorn-iron blade takes both hands, whether Q or E takes it up: then left and right click are its two sets of strikes. WASD, space, the wheel, B, C, F, H, M, R, N and shift N (the hour), T (stops time) are those of `gpu-fight.html`; the quality is on X, because Q is taken. J is still the sword (the right hand), K the left. Two straw figures stand before the bridge and never fall; whoever was chosen sleeps beyond it.

| File in `game/vista/` | |
|---|---|
| `js/weapons.json` | **the place to tune**: every weapon, its moves, harm, weight, reach, fire, and the rhythm |
| `js/weapons.js` | the rules: hands, clicks, which strike comes when, the way of the blade, what lies on the ground. Numbers in, numbers out |
| `js/weapons-fight.js` | puts them into a Fight (`fight.js`) from outside |
| `js/weapons-page.js`, `gpu-weapons.html` | the try-out page: things on the ground, figures, prompts, readout |

## Rhythm

Every strike has two moments after which another may begin: `flow` for the other hand, `again` for the same one, and `flow` is always earlier. A click waits up to 0.46 s for its turn (longer through a roll), two at most, one for each hand, in the order they were made. Clicking the same hand twice running drops what was meant for the other: so left and right in turn, however fast, always gives the quick rhythm, and hammering blindly is slower. A strike after the same hand counts in full towards a stagger, a strike after the other hand 0.85 of it (`flow_weight`).

A strike meets whoever the blade passes through between `hit` and `cut`, and, as in `fight.js`, whoever stands within the weapon's `reach` at `hit` though the blade ends just short of him (one, and only if the blade met nobody).

The longsword's two strikes are `RULE.SWING`, `RULE.REACH`, `RULE.ARC` and `RULE.DMG` of `fight.js` number for number; `rules.mjs` fails if either side changes.

## Into the real fights

    import {arm} from './weapons-fight.js';
    const A=await arm(FIGHT);A.give('l','torch');A.give('r','longsword');

That is all it takes; `fights.mjs` does exactly this to pages that know nothing of it. Nothing in `fight.js` is changed: `arm` wraps `hero1`, `strike`, `pose`, `step`, `reset` of that one Fight, its `input`, `snd.swing`, `fx.setLamps` and `fx.edge.add`, and says at each place which lines it stands for. Moving it into `fight.js` for good means putting those pieces where they say.

- Buttons are heard through `mousedown`, not `pointerdown`: with one button held, pressing the second sends no `pointerdown`.
- `F.sw` is the strike. It has every field of a `SWING` entry, and `hand`, `weapon`, `how` (`fresh`, `flow`, `again`), `weight`.
- An enemy is told of a blow through the calls he has (`hurt`, `cut`). His count towards a stagger (`f.poise`) goes up by the weight of the blow instead of by one.
- Fire (`burn`) takes health directly and never the last point: killing is left to a blow, so that every enemy dies the way his file says.
- `A.on((what,d)=>…)` tells of `swing`, `hit`, `burn`, `took`, `laid`, `empty`, and of `buries` and `frees` (`{p,weapon}`: the Thorn-iron blade goes into the ground at p, and he has it out again). `A.stuck` is true between the two.
- `A.marks` are others he can strike besides the enemy: `{id,x,y,z,r,h,open,hurt(blow),burn(dmg)}`.

- `await A.put('dagger',{x,z,yaw})` lays a thing into the world; `A.take(h)`, `A.lay(h)` are what Q and E do.

Taking up: he runs to the thing if it is more than a step away, plays `pickup_l` or `pickup_r` while he slides to where `at` in `hero.json` wants him, and only at the event `takes` it changes hands (`hero.hold`). Until `timing.free` he can strike no blow, but clicks are kept; a roll or a wound before `takes` leaves the thing where it is. Laying down is the same clip.

Clips, their times and `reach` come from `hero.json` (`rules.mjs` checks the clips against its `weapons`); what stands in `weapons.json` wins. To keep a weapon out of a hand, take that hand's line out of its `moves`.

For the renderer there are only numbers and calls it had already. A torch on the ground: `world.torch.take(A.lying)`, `{torch: Object3D where the flame is, torchModel, torchHeld: true}`, and `lamp.at` and `lamp.radius` from `ground` in `weapons.json` (a higher and wider flame burns out no snow, farther off it is as bright as before); taken up again it is `take(hero)`. There is one torch lamp, so one torch burns at a time. The dagger's `glint`: the way of the blade is handed to `fx.edge` stronger where `fx.fires()` says it is dark. Its `shine`: at rest in his hand the blade's own `uEmit` is set once a frame, from the same lamps and how its flat side is turned to the eye; 0 on the ground and in the light.

## The Thorn-iron blade

`"hands":"two"`: `moves.l` is the left button, `moves.r` the right; from `flow` on the other button's set may go on, and each set remembers where it was. `A.give('r','thornblade')` puts it into both hands. There is no torch then: `A.torch()` says `none` (or `ground`).

- Left: three wide cuts (`arc` up to 2.4 rad to either side), every one meets whoever stands in its way. Right: rip, bury, lunge. While it is buried nothing is allowed: `dodge`, `move`, `flow` and `again` of `thorn_bury` all come after `timing.frees`; only a wound takes him out of it.
- `weight` 2 to 3.6: the Bellwraith counts to 5 until he staggers. It is not lessened by going from button to button, as it is from hand to hand.
- `glow` in `weapons.json` drives what is in its cracks, as numbers: `item.glow` for the surface (hero.js multiplies his own `swell` in), and the one lamp a fight has for blows (`fx.lh`, `stage.hitAt`), which goes with the blade while he holds it. `arc` (red, green, blue; may be over 1) is the own light of its way through the air on the WebGPU page: a dark red smear with hot lines, `coals()` in `edge.wgsl`, the same in the dark and beside a fire. `fx.edge.arc` carries it there. Without `arc` a weapon's way is steel in the light of the lamps, as the longsword's; the WebGL page knows no `arc` and takes the lamp's colour and `trail`. `sparks` 1: what its blows strike off the enemy are embers (kind 1.3 in `grain.wgsl`), and straw flies singed. `edge` [in a strike, at a hit]: how hot the edges of the iron get, 0 to 1 (`item.edge`, the surface option `edge` in `gpu/material.js`). While a blow holds time (`F.stop`) the arc hardly ages and the edges do not cool: that is the moment one has to see it (`tools/vista/gpu/shots/field2-blade-impact.jpg`: before left, after right, 0.05 s before the hit to 0.24 s after it).
- It lies with its grip at `at`, not its middle; `pick.lies` is the way `pickup_two` lifts it, so that he goes round to stand to it rightly.

From the game camera (`shots/16-thorn-thickness.jpg`, at rest, by a fire and in the shade, as it is, 1.35 and 1.7 times as thick): in the shade the glow is enough, on firelit stone only the thickness helps.

## Tests

`node tools/vista/weapons/rules.mjs` (no browser, a second): clicks, memory, hands, the blade at 24, 60 and 144 pictures a second, and the table below. `test.mjs [--part rules|rhythm|two] [--shots dir]`: real mouse and keys in a hidden browser, also that every key of the page does one thing only; `two` is the Thorn-iron blade. Each part takes a minute. `fights.mjs [page] [enemy ...] [--both]`: the weapons in the real fights, every stroke against the old rule; `--both` with the Thorn-iron blade. One browser at a time.

What a perfect player gets out of each pairing, one enemy, no critical strokes, the stop of each blow included:

    longsword alone (as the game was)          1.90 strikes/s   0.525 s apart   70 harm/s   1.9 stagger/s
    torch and longsword, hand after hand       2.77 strikes/s   0.361 s apart   89 harm/s   2.3 stagger/s  (5 harm of it fire)
    torch alone                                1.91 strikes/s   0.524 s apart   49 harm/s   1.8 stagger/s  (5 harm of it fire)
    dagger and longsword, hand after hand      3.44 strikes/s   0.291 s apart   96 harm/s   2.3 stagger/s
    two daggers, hand after hand               4.56 strikes/s   0.219 s apart   87 harm/s   2.3 stagger/s
    one dagger                                 3.19 strikes/s   0.313 s apart   61 harm/s   1.9 stagger/s
    thorn-iron blade, left button              1.15 strikes/s   0.869 s apart   93 harm/s   2.6 stagger/s
    thorn-iron blade, right button             0.91 strikes/s   1.094 s apart   92 harm/s   2.4 stagger/s
    thorn-iron blade, left and right in turn   1.22 strikes/s   0.819 s apart   111 harm/s  2.9 stagger/s

Stagger is the weight of the blows: the enemies count it.
