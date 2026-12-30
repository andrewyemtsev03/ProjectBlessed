# Weapons in two hands

`cd game && npx --yes http-server . -p 8123 -c-1`, then http://127.0.0.1:8123/vista/gpu-weapons.html (needs WebGPU). `?enemy=wheel` or `crow`, `?dark=`, `?tier=` as in `gpu-fight.html`.

Left click: the left hand's next strike. Right click: the right hand's. Q takes up with the left hand, E with the right, every weapon with either; if the hand is full, the two change places when the key is let go. Held down, Q or E lays down what that hand holds. The Thorn-iron blade takes both hands, whether Q or E takes it up: then left and right click are its two sets of strikes. WASD, space, the wheel, B, C, F, H, M, R, N and shift N (the hour), T (stops time) are those of `gpu-fight.html`; the quality is on X, because Q is taken. J is still the sword (the right hand), K the left. **Left and right together**: the move of the pair he holds. **F** uses the relic, **G** takes up the one at his feet or changes it, **Z** makes the straw men strike back (to try the guards); shift F and shift G are what F and G are elsewhere. Two straw figures stand before the bridge and never fall; whoever was chosen sleeps beyond it.

| File in `game/vista/` | |
|---|---|
| `js/weapons.json` | **the place to tune**: every weapon, its moves, harm, weight, reach, fire, and the rhythm |
| `js/weapons.js` | the rules: hands, clicks, which strike comes when, the way of the blade, what lies on the ground. Numbers in, numbers out |
| `js/weapons-fight.js` | puts them into a Fight (`fight.js`) from outside |
| `js/relics.js` | the rules of the relics: one carried, its cooldown, the step, the burning way, the ring |
| `js/weapons-skills.js` | puts both buttons together and the relics into an armed Fight: `skills(arms)` |
| `js/weapons-plain.js` | what is heard of them, the jolts, and plain stand-ins for the eye. On WebGPU the combined moves have their real effects (`fx.pairs`, `gpu/pair-fx.js`) and the stand-ins for them stay away; the older WebGL page and the relics still show them |
| `js/weapons-page.js`, `gpu-weapons.html` | the try-out page: things on the ground, figures, prompts, readout |

## Rhythm

Every strike has two moments after which another may begin: `flow` for the other hand, `again` for the same one, and `flow` is always earlier. A click waits up to 0.46 s for its turn (longer through a roll), two at most, one for each hand, in the order they were made. Clicking the same hand twice running drops what was meant for the other: so left and right in turn, however fast, always gives the quick rhythm, and hammering blindly is slower. A slow weapon with `tap` (the Thorn-iron blade) has only ONE click waiting, the newest, for `keep` (0.62 s; its shortest flow is 0.60; the moment a landed blow holds the picture does not count). Up to three clicks within `tap` (0.25 s), the first out of a stand, are one phrase and all come: left-right-left gives three. So one strike at most begins after the last click of a hammering, no later than 0.62 s after it, plus the hold of a blow that landed in between. A strike after the same hand counts in full towards a stagger, a strike after the other hand 0.85 of it (`flow_weight`).

A strike meets whoever the blade passes through between `hit` and `cut`, and, as in `fight.js`, whoever stands within the weapon's `reach` at `hit` though the blade ends just short of him (one, and only if the blade met nobody).

The longsword's two strikes are `RULE.SWING`, `RULE.REACH`, `RULE.ARC` and `RULE.DMG` of `fight.js` number for number; `rules.mjs` fails if either side changes.

## Walking while he strikes

He walks on under every strike of a weapon of one hand (`"walk": true` in `weapons.json`), in either hand; `?walkSword=0` has him stand to all of them, to compare. A key pressed at any moment of the strike takes over his legs (`F.sw.steered`): no step into the strike any more, not even if it is let go, 4.6 m/s at most, chill slows him as ever. Which way he strikes is settled as the strike begins. Keys down, he turns only to whom the blade reaches from where he is. Without a key everything is as it was.

A pair's move says for each stage whether he may walk (`walk`). He walks under torch and sword, two daggers, two swords, two torches (cuts: the blade meets what it passes through, wherever he goes) and under the thrown fire (a cone from where he is). He stands to the cross-parry and its answer, where the stance is the guard, and to everything of the Thorn-iron blade and the Giant's Bone.

Dagger and torch are short, and without the step they whiffed at whoever stood just beyond them. So his own way bends toward the one he strikes at, if that one is no more than `close` (0.6 m) beyond the weapon's reach (`Fight.closes`; `bend`: how much). It is no lunge: he walks no faster for it, it does nothing while he stands or steers away, and ends where the next blow can follow. The longsword reaches far enough and has none. Round somebody at 0.8 to 1.6 m the dagger meets with 65 of 100 cuts (38 before), the torch with 85 (61): `node tools/vista/weapons/walk-reach.mjs [--close 0] [--map]` (no browser, 20 s), on the page `walk-play.mjs reach`.

`Fight.walkable(sw)` decides, `hero.walkSword` tells the hero before each step, `js/sword-footwork.js` has his legs. Tests: `walk-sword.mjs` (parts, weapons and rates in its first lines), `walk-play.mjs` (the longsword from outside), `../hero/walksword.mjs` and `walkswordsteps.mjs` (feet and steps, no browser), `../dead/walk-force.mjs` (which way he throws), `../hero/walkswordlook.mjs` (strips and films).

## Into the real fights

    import {arm} from './weapons-fight.js';
    const A=await arm(FIGHT);A.give('l','torch');A.give('r','longsword');

That is all it takes; `fights.mjs` does exactly this to pages that know nothing of it. Nothing in `fight.js` is changed: `arm` wraps `hero1`, `strike`, `pose`, `step`, `reset` of that one Fight, its `input`, `snd.swing`, `fx.setLamps` and `fx.edge.add`, and says at each place which lines it stands for. Moving it into `fight.js` for good means putting those pieces where they say.

- Buttons are heard through `mousedown`, not `pointerdown`: with one button held, pressing the second sends no `pointerdown`.
- `F.sw` is the strike. It has every field of a `SWING` entry, and `hand`, `weapon`, `how` (`fresh`, `flow`, `again`), `weight`.
- An enemy is told of a blow through the calls he has (`hurt`, `cut`). His count towards a stagger (`f.poise`) goes up by the weight of the blow instead of by one.
- Fire (`burn`) takes health directly and never the last point: killing is left to a blow, so that every enemy dies the way his file says.
- `A.on((what,d)=>…)` tells of `swing`, `hit`, `burn`, `took`, `laid`, `empty`, and of `buries` and `frees` (`{p,weapon}`: the Thorn-iron blade goes into the ground at p, and he has it out again). `A.stuck` is true between the two.
- `A.marks` are others he can strike besides the enemy's own list (`him.targets()`, one or many; nobody has a fixed name): `{id,x,y,z,r,h,open,hurt(blow),burn(dmg)}`.

- `await A.put('dagger',{x,z,yaw})` lays a thing into the world; `A.take(h)`, `A.lay(h)` are what Q and E do.

Taking up: he runs to the thing if it is more than a step away, plays `pickup_l` or `pickup_r` while he slides to where `at` in `hero.json` wants him, and only at the event `takes` it changes hands (`hero.hold`). Until `timing.free` he can strike no blow, but clicks are kept; a roll or a wound before `takes` leaves the thing where it is. Laying down is the same clip.

Clips, their times and `reach` come from `hero.json` (`rules.mjs` checks the clips against its `weapons`); what stands in `weapons.json` wins. To keep a weapon out of a hand, take that hand's line out of its `moves`.

For the renderer there are only numbers and calls it had already. A torch on the ground: `world.torch.take(A.lying)`, `{torch: Object3D where the flame is, torchModel, torchHeld: true}`, and `lamp.at` and `lamp.radius` from `ground` in `weapons.json` (a higher and wider flame burns out no snow, farther off it is as bright as before); taken up again it is `take(hero)`. There is one torch lamp, so one torch burns at a time. The dagger's `glint`: the way of the blade is handed to `fx.edge` stronger where `fx.fires()` says it is dark. Its `shine`: at rest in his hand the blade's own `uEmit` is set once a frame, from the same lamps and how its flat side is turned to the eye; 0 on the ground and in the light.

## The Thorn-iron blade

`"hands":"two"`: `moves.l` is the left button, `moves.r` the right; from `flow` on the other button's set may go on, and each set remembers where it was. `A.give('r','thornblade')` puts it into both hands. There is no torch then: `A.torch()` says `none` (or `ground`).

- Left: three wide cuts (`arc` up to 2.4 rad to either side), every one meets whoever stands in its way. Right: rip, bury, lunge. While it is buried nothing is allowed: `dodge`, `move`, `flow` and `again` of `thorn_bury` all come after `timing.frees`; only a wound takes him out of it.
- `weight` 2 to 3.6: the Bellwraith counts to 5 until he staggers. It is not lessened by going from button to button, as it is from hand to hand.
- `glow` in `weapons.json` drives what is in its cracks, as numbers: `item.glow` for the surface (hero.js multiplies his own `swell` in), and the one lamp a fight has for blows (`fx.lh`, `stage.hitAt`), which goes with the blade while he holds it. `arc` (red, green, blue; may be over 1) is the own light of its way through the air on the WebGPU page: a dark red smear with hot lines, `coals()` in `edge.wgsl`, the same in the dark and beside a fire. `fx.edge.arc` carries it there. Without `arc` a weapon's way is steel in the light of the lamps (longsword and dagger: `gpu/wgsl/pair-cut.wgsl`, before and after in `shots/streak-sword-dagger.jpg`); the WebGL page knows no `arc` and takes the lamp's colour and `trail`. `sparks` 1: what its blows strike off the enemy are embers (kind 1.3 in `grain.wgsl`), and straw flies singed. `edge` [in a strike, at a hit]: how hot the edges of the iron get, 0 to 1 (`item.edge`, the surface option `edge` in `gpu/material.js`). While a blow holds time (`F.stop`) the arc hardly ages and the edges do not cool: that is the moment one has to see it (`tools/vista/gpu/shots/field2-blade-impact.jpg`: before left, after right, 0.05 s before the hit to 0.24 s after it).
- It lies with its grip at `at`, not its middle; `pick.lies` is the way `pickup_two` lifts it, so that he goes round to stand to it rightly.

From the game camera (`shots/16-thorn-thickness.jpg`, at rest, by a fire and in the shade, as it is, 1.35 and 1.7 times as thick): in the shade the glow is enough, on firelit stone only the thickness helps.

## Both buttons together

A single click never waits: its strike begins at once. If the other button is pressed within 110 ms (`rhythm.together`) while the first is still down, the pair's move takes its place out of the same pose. Two taps within 70 ms (`tap`) count even if the first was let go; a roll asked for between the two parts them. In the middle of another strike the move waits for its turn like any click; a guard comes as soon as the other hand could. Why so: waiting 110 ms to see whether the other button comes would be felt in every click; this is felt in none, and the first frames of a wind-up can be taken back unseen. "Still down" keeps quick left-right tapping apart from it.

Nothing but the two mouse events decides whether they were together: the times are those the events carry, and how far the first strike has got by the time the page hears of the second does not matter (it did: that strike had to be younger than 0.11 s, and the window was 75 ms, so a player with slow fingers or a busy computer got two single strikes). If the first strike has already met somebody, a guard still comes at once, any other move as soon as the other hand could.

`pairs` in `weapons.json`, one entry a pair, left+right; the other order counts too unless it has its own. `kind` attack, guard or trick, and `stages`, one strike after the other (all fields are explained at the top of the file). `any` is every pair without an entry.

| Pair | Move | |
|---|---|---|
| torch + longsword | Brand | the torch (weight 3), then the sword (2.6): the Bellwraith staggers. Burns 4 s |
| torch + dagger | Gout of fire | a cone, 3.3 m, small harm, burns 3 s |
| dagger + longsword | Cross-parry | catches from the first moment to 0.36 s; then 1.3 s for an answer of either hand, harm x1.9, weight x2.4. Caught nothing: 0.6 s lost, 0.42 before he can roll |
| dagger + dagger, longsword + longsword | Double cut | |
| Thorn-iron blade | Planted guard | catches as long as both are held, 1.6 s at most, then the shove (weight 4). A caught blow brings the shove at once, harm x2 |
| any other | Joint strike | left, then right |

Every stage has a clip made for it, named in `clip` (one name, or `{"l":..,"r":..}` by the hand that holds the `with` weapon); its seconds come from `hero.json`, what is written beside it wins. Three more places take a clip: `guard.clip` (played when a blow is caught), `guard.riposte.clips` (`{weapon:{l,r}}`: the answer of either hand instead of its next ordinary strike) and `caught` (a stage's clip when it answers a caught blow). For a new pair a stand-in can be put together from other clips with `use`, `rate`, `from` and `still`; mark it `"stand_in": true`.

## Relics

`relics` in `weapons.json`: `cooldown`, `clip` (`clip_two` with a weapon for both hands), `free` and `end`, and `events`. One is carried. The cooldown belongs to the relic and goes on while it lies on the ground. It begins with the key; where an event says `"spends": true` it begins only when that event comes (`due` in `js/relics.js`), and whoever is struck before it has lost nothing and may use it again at once. A press is kept for 0.25 s; it may be used whenever he may roll. A click or a roll asked for while it goes on waits for him, however early it was, and ends it at `free`. There are three. `hanged_hand` (60 s; its event `"do":"hands"`: `reach` how far the black water runs, `seize` how far off somebody may stand, `arms` how many, `for` how long they hold, `lay` how near before him the seized one is laid, `drag` how far it is dragged at most, `damage`, `weight` and `stop` of the blow with which the hand comes down) is `js/relic-hand.js`, its looks and what an enemy needs for it: `game/vista/gpu/README.md`, The Hanged Man's Hand; he plays `kneel` for it. The others: `ember_step` (6 s; up to 4.4 m towards the cursor, through whoever stands there, nothing hurts him for 0.4 s, the way burns for 2.8 s; it ends at edges, walls and never inside of anybody) and `stagger_ring` (9 s; 3.8 m all round, weight 5). Taking a relic up plays `invoke` over whatever his feet do. `walking` names a clip for a relic used on the way (only the ring has it: `invoke`): his feet and his facing go on, the ring, the waiting clicks and `free` stay the same. The ember step moves him itself, so it always stops his feet.

## Pairs and relics in the real fights

    import {skills} from './weapons-skills.js';
    const A=await arm(FIGHT),S=skills(A);S.carry('ember_step');   // S.use() on its key, S.relic.part for its mark

That is all. It wraps `hero1`, `wound`, `reset` of the Fight and `targets`, `after` of the Armed, from outside. While a relic is used `F.state` is `'skill'`.

- A blow is turned in `F.wound(x,z,w)`: caught, it gives back false like a blow that missed. `w.from` is the id of whoever struck, as in his `targets()`; it may be left out only where there is one enemy. `w.guard:false` cannot be caught; rings along the ground and grips never are.
- The enemy whose blow was caught counts as open (`targets`) for the time of the answer. His Mind is told, `parried(seconds)` (`fight-foe.js`), out of the very `F.wound()` he is calling, and shows it with what he has: the Wheel goes over out of a charge and is thrown back when he only brushes past, the Scythecrow is stuck, the Bottled Hand sits fast (in its rage too), the Last Door's grip breaks, the Lady reels (whirling or charging; not for her light and her panes). The Bellwraith has only his ring, which no guard catches. Stills: `shots/27` to `32`, each caught, a third of a second on, most of a second on.
- Effects and sounds: `A.on((what,d)=>…)`, words at the top of `weapons-skills.js`; `skills(A,{look:mine})` puts another function in the place of `weapons-plain.js`.

## The gun (Cinder Maw, id pistol)

A weapon with `scatter` in `weapons.json` has no blade: at `hit` it fires one fan (`js/scattergun.js`), loads itself again in `cooldown` seconds and never repeats while the button is held. A click up to `rhythm.keep` before it is loaded waits for it, earlier ones are nothing; the other hand never waits. A line of sight from his chest decides who is behind cover. `infusion: "Chaos"` (`js/chaos-weapon.js`): twice the harm written there, five health a shot whether it meets anybody or not, and refused at five or less, at the click and again at the shot. Everything seen and heard is born at `A.on("chaosBlast")` (`js/scattergun-fx.js`; words: `chaosBlast` {hand, muzzle, grip, face, half, range, strike, hits}, `ready` {hand}); a click refused for want of health is only a dry click and a gesture (below). The model: bore +X, top of the grip +Y, node `muzzle`; `ITEMS.pistol.rake` turns it in the fist, and the clips `pistol_l`, `pistol_r` are aimed for that. Nobody starts with it.

A Mythic gun can carry two to six bonuses (`js/gun-affixes.js`): the raw roll is `thing.gunAffixes`, `TwoHands.arms(hand)` gives back the weapon with it, and `kit.weapons` stays the plain one. A new roll is a new array. `gun-affixes.mjs` (no browser): dice, limits, falloff, shots. `gun-affixes-game.mjs [--out folder]` (hidden browser, a quarter of a minute): a plain and a rolled gun in a real fight.

What is seen of it: `js/scattergun-fx.js` hears what the rules tell and calls `js/maw-fx.js` (fire, powder smoke, fire on his arm, soot on the ground; `gpu/wgsl/maw-*.wgsl`, no simulation, three shots at most) and `js/scattergun-act.js` (kick, reload, refusal: laid over his pose, never his place or the moment of the shot). All of it follows the weapon as rolled (`TwoHands.arms`): the cone its spread and full distance, the reload its cooldown; the snap of the lock is the word `ready`. The barrel is parted from the stock when the file is loaded (`held.js`: `breaks`). A shot refused for want of health is a dry click (`mawdry`), a gesture and a breath of smoke, nothing else. `maw-look.mjs --shots folder` or `--film out.mp4` (hidden browser, half a minute): the shot from the game's camera with a held clock, either hand, walking, refused, with any roll, on the bridge or in the Court (`--foe pack`). `maw-sound.mjs`: its reload and its dry click. `maw-cost.mjs`: what fire and smoke cost the card.

`scattergun.mjs` (no browser): the rules. `pistol-game.mjs <foe> [--hand l] [--out folder] [--page fight.html]` (hidden browser, a quarter of a minute): the same in a real fight, with stills. `pistol-sound.mjs`: how its sounds were mixed. `pistol-bore.mjs`: where the bore points in either hand when it goes off, without a browser. `pistol-bell.mjs`: the Bellwraith, as he comes on and as he reels, either hand. `pistol-serpent.mjs`: the serpent, aimed at either open head, at her body, and with a coil in the way. `pistol-dead.mjs`: one blast into the Frozen Dead: who is thrown, which way, and what is heard.

## Tests

`node tools/vista/weapons/hands.mjs [seed]` (no browser, a second): the rules of the Hanged Man's Hand: one arm, a ring of twelve, pictures a second, pillars, enemies that die or run. `hands-serpent.mjs [casts] [seed] [--shots sheet.jpg]` (hidden browser, a minute): the same against the serpent, called at any moment of the real fight, and the shape of every arm in every picture: how far bent, wrung, how steep, no jump. `hands-play.mjs [--shots dir]` (hidden browser, a minute): it as one plays it, G, F and clicks: both heads down four seconds, his blows land, nothing hurts him, he is to be seen, all of it gone afterwards, and her end in the grip of the hands. `hands-arm.mjs [case ..]` (hidden browser, twenty seconds): four arms that once snapped, folded or wrung themselves as they touched her, put through the same moments again from `hands-arm.json.gz`, at 60, 30 and 120 pictures a second; `ARM=<a relic-arm.js>` measures another one. `hands-clear.mjs [case ..]` (hidden browser, twenty seconds): whether the arms go round her or through her: four casts from `hands-clear.json.gz`, three of them with coils held high and one in a tight knot, each drawn as it was before and as it is now, the skin of every arm measured against all of her on its way and while it holds; and that this is only drawn, for the rules throw the same dice and do the same with it and without. Where an arm is seen to break out (`base`), from which side its palm comes (`round`) and how its elbow is swung (`tip`) are settled in `settle()` and `near()` of `js/relic-hand.js`; the rules reckon with `home`. `HAND=<a relic-hand.js>`, `ARM=<a relic-arm.js>` measure others, `LIST=1` names the worst arms. `hands-high.mjs [cases]` (hidden browser, a minute and a half): she lies in a tight knot, her necks leave it up to four metres high, both heads alive or one of them dead: a hand on every living crown, the skull down where the sword reaches it, every blow bites, one head alone he reaches on foot; not through her own coils, smoothly, and every number of hers whole. `hands-rear.mjs [rear edges sides awake roll rolls held beside above rising rules]` (hidden browser, a minute or two a set; `--cases json`, `--film out.mp4`): called from any side of her, in her waking and awake, he goes to the held head on foot, without Space or Shift: at least three blows of the longsword, also where her body lies in the way (`rear`), no faster than he runs, not through her nor through a giant hand; let go while he stands on her back he slides off unhurt, before she stands; she dies under him; coiled high, struck before the fist is down, or held by the Stomp nobody gets up on her. `roll` (nine moments), `rolls` (eight directions) and `held` are the rolls with Space as they let go: every picture of them measured against a roll on open ground, he falls and rolls on, never lifted, thrown, halted in the air or shaken, never in her, and a way out on foot is left. `beside`: begun in the air closer to her hide than he stands on the ground, away from her, on both sides of her: with nothing in the way path and distance are those of any roll. `above`: the same, begun up to .6 m inside her edge while he is still over her, and never upward; one that leads into her, a post or along her still slides first. `rising`: she gets up under him: three real releases recorded picture by picture and played again from 57 places on her back, 1575 times, standing, walking and, behind her heads, rolling: carried at most 1.3 m up and no faster than he climbs, neither feet nor body in her, on free ground within 1.35 s. `hands-spent.mjs` (hidden browser, 15 s): struck by a scarecrow before the fist is down he keeps the relic, its orb stays full and F works again at once; after that it takes its 60 s, once. `node tools/vista/weapons/rules.mjs` (no browser, a second): clicks, memory, hands, the blade at 24, 60 and 144 pictures a second, and the table below. `test.mjs [--part rules|rhythm|two] [--shots dir]`: real mouse and keys in a hidden browser, also that every key of the page does one thing only; `two` is the Thorn-iron blade. Each part takes a minute, and like `skills.mjs` it waits for the game, not for the clock on the wall. A test that changes weapons waits for `ARMS.free` and an empty queue first, as the keys do; should something change them in the middle of a move of both hands all the same, the rest of that move is dropped (`TwoHands.forget`). `hands.mjs` (no browser, a second): the Hanged Man's Hand, when what happens and where the ground may break. `pairs.mjs` (no browser): both buttons together at 8 to 148 pictures a second and with presses heard up to 120 ms late, every pair, guards, relics, and what each is worth. `skills.mjs [--part pairs|parry|relics|fight] [--foe name,name] [--shots dir]`: the same with real mouse events, and on `gpu-fight.html` against every enemy. It waits for the game's own time and never for the wall's, so it holds on a busy computer: `load.mjs SECONDS` beside it is one. `fights.mjs [page] [enemy ...] [--both]`: the weapons in the real fights, every stroke against the old rule; `--both` with the Thorn-iron blade. One browser at a time.

`node tools/vista/weapons/frost.mjs` (no browser, a second): the rules of The Still Heart: the cone to its rim, cover and pillars, one second at any number of pictures, blows and deaths in the ice, cooldown. `frost-fights.mjs [who ..] [--rounds 10] [--shots dir]` (hidden browser, up to a minute for each enemy): the same in the real fights, cast at whatever they are about to do: nothing of them moves or hurts, nothing strikes at the thaw, killed just before and just after the end, one crack and one burst for each (one for the whole serpent), a new fight.

What a perfect player gets out of each pairing, one enemy, no critical strokes, the stop of each blow included:

    longsword alone (as the game was)          1.90 strikes/s   0.525 s apart   70 harm/s   1.9 stagger/s
    torch and longsword, hand after hand       2.77 strikes/s   0.361 s apart   89 harm/s   2.3 stagger/s  (5 harm of it fire)
    torch alone                                1.91 strikes/s   0.524 s apart   49 harm/s   1.8 stagger/s  (5 harm of it fire)
    dagger and longsword, hand after hand      3.44 strikes/s   0.291 s apart   96 harm/s   2.3 stagger/s
    two daggers, hand after hand               4.56 strikes/s   0.219 s apart   87 harm/s   2.3 stagger/s
    one dagger                                 3.19 strikes/s   0.313 s apart   61 harm/s   1.9 stagger/s
    thorn-iron blade, left button              1.05 strikes/s   0.952 s apart   85 harm/s    2.3 stagger/s
    thorn-iron blade, right button             0.91 strikes/s   1.099 s apart   90 harm/s    2.3 stagger/s
    thorn-iron blade, left and right in turn   1.11 strikes/s   0.903 s apart   100 harm/s   2.7 stagger/s

Stagger is the weight of the blows: the enemies count it.

## The Widow's Hook (trial, only with `?arsenal=1`)

`hook-game.mjs` page, loadout, save and words; `hook-crowd.mjs` a crowd that comes by itself, real mouse buttons, pictures with `--shots`; `widowhook/cases.mjs dead|bell|serpent|pack` the rules in the fight; `widowhook/test.mjs` the rules without a browser; `widows-hook/art.mjs` its card and bag pictures.

To try the Cinder Maw by hand: `gpu-fight.html?enemy=dead&moves=1&bag=0&hold=pistol` (or `enemy=pack`) starts with it in his right hand. Without a bag nothing saved is read or written.
